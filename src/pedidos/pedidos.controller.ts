import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { UsuarioId } from '../auth/usuario-id.decorator';
import { PedidoDto } from './pedidos.dto';
import { PedidosService } from './pedidos.service';

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly service: PedidosService) {}

  @Get()
  list(@UsuarioId() usuarioId: number) {
    return this.service.list(usuarioId);
  }

  @Get(':id')
  get(@UsuarioId() usuarioId: number, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(usuarioId, id);
  }

  @Post()
  create(@UsuarioId() usuarioId: number, @Body() dto: PedidoDto) {
    return this.service.create(usuarioId, dto);
  }

  @Put(':id')
  update(
    @UsuarioId() usuarioId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PedidoDto,
  ) {
    return this.service.update(usuarioId, id, dto);
  }

  @Delete(':id')
  remove(@UsuarioId() usuarioId: number, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(usuarioId, id);
  }
}
