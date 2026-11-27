import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RelatoriosService {
  constructor(private readonly db: PrismaService) {}

  /**
   * Consulta avançada: junta Pedido, Usuario, Recibo, Item e Guitarra (5 tabelas)
   * e calcula, por pedido, o total em centavos, as unidades e os modelos vendidos.
   */
  vendas(usuarioId: number) {
    return this.db.$queryRaw`
      SELECT p.id, p.cliente, p.data, r.codigo AS recibo, u.nome AS vendedor,
             SUM(i.quantidade)::int AS unidades,
             SUM(i.quantidade::bigint * i."precoCentavos")::text AS "totalCentavos",
             string_agg(g.modelo, ', ' ORDER BY g.modelo) AS modelos
      FROM "Pedido" p
      JOIN "Usuario" u ON u.id = p."usuarioId"
      JOIN "Recibo" r ON r."pedidoId" = p.id
      JOIN "Item" i ON i."pedidoId" = p.id
      JOIN "Guitarra" g ON g.id = i."guitarraId"
      WHERE p."usuarioId" = ${usuarioId}
      GROUP BY p.id, r.codigo, u.nome
      ORDER BY p.id DESC`;
  }
}
