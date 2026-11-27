import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ItemDto, PedidoDto } from './pedidos.dto';

const detalhe = {
  recibo: true,
  itens: { include: { guitarra: true }, orderBy: { guitarraId: 'asc' as const } },
};

@Injectable()
export class PedidosService {
  constructor(private readonly db: PrismaService) {}

  list(usuarioId: number) {
    return this.db.pedido.findMany({
      where: { usuarioId },
      include: detalhe,
      orderBy: { id: 'desc' },
    });
  }

  get(usuarioId: number, id: number) {
    return this.db.pedido.findUniqueOrThrow({ where: { id, usuarioId }, include: detalhe });
  }

  /**
   * Regra de negócio: baixa o estoque de cada item. A condição `estoque >= quantidade`
   * na própria atualização impede estoque negativo mesmo com vendas simultâneas (409).
   * Devolve as linhas do pedido já com o preço cobrado.
   */
  private async reservar(
    tx: Prisma.TransactionClient,
    usuarioId: number,
    itens: ItemDto[],
    precos = new Map<number, number>(),
  ) {
    const linhas: { guitarraId: number; quantidade: number; precoCentavos: number }[] = [];

    // Ordem fixa por id evita travamento (deadlock) entre transações concorrentes.
    for (const item of [...itens].sort((a, b) => a.guitarraId - b.guitarraId)) {
      const guitarra = await tx.guitarra.findFirst({
        where: { id: item.guitarraId, usuarioId },
      });
      if (!guitarra) throw new BadRequestException('Guitarra inválida.');

      const baixa = await tx.guitarra.updateMany({
        where: { id: guitarra.id, usuarioId, estoque: { gte: item.quantidade } },
        data: { estoque: { decrement: item.quantidade } },
      });
      if (!baixa.count) {
        throw new ConflictException('Estoque insuficiente para ' + guitarra.modelo);
      }

      // Preço vigente na venda; em edição, mantém o preço já cobrado antes.
      linhas.push({ ...item, precoCentavos: precos.get(guitarra.id) ?? guitarra.precoCentavos });
    }
    return linhas;
  }

  /** O pedido e o recibo (1:1) nascem juntos, na mesma transação da baixa de estoque. */
  create(usuarioId: number, dto: PedidoDto) {
    return this.db.$transaction(async (tx) => {
      const itens = await this.reservar(tx, usuarioId, dto.itens);
      return tx.pedido.create({
        data: {
          usuarioId,
          cliente: dto.cliente.trim(),
          itens: { create: itens },
          recibo: { create: { codigo: randomUUID() } },
        },
        include: detalhe,
      });
    });
  }

  /** Repõe no estoque os itens de um pedido e devolve os preços que já haviam sido cobrados. */
  private async devolver(tx: Prisma.TransactionClient, id: number) {
    const itens = await tx.item.findMany({
      where: { pedidoId: id },
      orderBy: { guitarraId: 'asc' },
    });
    for (const item of itens) {
      await tx.guitarra.update({
        where: { id: item.guitarraId },
        data: { estoque: { increment: item.quantidade } },
      });
    }
    return new Map(itens.map((item) => [item.guitarraId, item.precoCentavos]));
  }

  /** Edição: repõe os itens antigos, reserva os novos e, se faltar estoque, desfaz tudo (409). */
  update(usuarioId: number, id: number, dto: PedidoDto) {
    return this.db.$transaction(async (tx) => {
      // O UPDATE bloqueia este pedido antes da leitura dos itens antigos.
      await tx.pedido.update({ where: { id, usuarioId }, data: { cliente: dto.cliente.trim() } });
      const precos = await this.devolver(tx, id);
      const itens = await this.reservar(tx, usuarioId, dto.itens, precos);
      await tx.item.deleteMany({ where: { pedidoId: id } });
      return tx.pedido.update({
        where: { id },
        data: { itens: { create: itens } },
        include: detalhe,
      });
    });
  }

  /** Cancelamento: devolve o estoque e apaga o pedido (itens e recibo saem em cascata). */
  remove(usuarioId: number, id: number) {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Pedido" WHERE id = ${id} AND "usuarioId" = ${usuarioId} FOR UPDATE`;
      await tx.pedido.findUniqueOrThrow({ where: { id, usuarioId } });
      await this.devolver(tx, id);
      return tx.pedido.delete({ where: { id } });
    });
  }
}
