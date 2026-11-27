import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGuitarraDto, UpdateGuitarraDto } from './guitarras.dto';
@Injectable()
export class GuitarrasService {
  constructor(private db: PrismaService) {}
  list(usuarioId: number) {
    return this.db.guitarra.findMany({ where: { usuarioId }, orderBy: { modelo: 'asc' } });
  }
  get(usuarioId: number, id: number) {
    return this.db.guitarra.findUniqueOrThrow({ where: { id, usuarioId } });
  }
  create(usuarioId: number, dto: CreateGuitarraDto) {
    return this.db.guitarra.create({ data: { ...dto, modelo: dto.modelo.trim(), usuarioId } });
  }
  update(usuarioId: number, id: number, dto: UpdateGuitarraDto) {
    return this.db.guitarra.update({
      where: { id, usuarioId },
      data: { ...dto, modelo: dto.modelo?.trim() },
    });
  }
  remove(usuarioId: number, id: number) {
    return this.db.guitarra.delete({ where: { id, usuarioId } });
  }
}
