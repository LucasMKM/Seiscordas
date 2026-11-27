import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UsuarioId } from '../auth/usuario-id.decorator';
import { CreateGuitarraDto, UpdateGuitarraDto } from './guitarras.dto';
import { GuitarrasService } from './guitarras.service';

@Controller('guitarras')
export class GuitarrasController {
  constructor(private readonly service: GuitarrasService) {}

  @Get()
  list(@UsuarioId() usuarioId: number) {
    return this.service.list(usuarioId);
  }

  @Get(':id')
  get(@UsuarioId() usuarioId: number, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(usuarioId, id);
  }

  @Post()
  create(@UsuarioId() usuarioId: number, @Body() dto: CreateGuitarraDto) {
    return this.service.create(usuarioId, dto);
  }

  @Patch(':id')
  update(
    @UsuarioId() usuarioId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGuitarraDto,
  ) {
    return this.service.update(usuarioId, id, dto);
  }

  @Delete(':id')
  remove(@UsuarioId() usuarioId: number, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(usuarioId, id);
  }
}
