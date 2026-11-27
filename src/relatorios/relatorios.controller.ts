import { Controller, Get } from '@nestjs/common';
import { UsuarioId } from '../auth/usuario-id.decorator';
import { RelatoriosService } from './relatorios.service';

@Controller('relatorios')
export class RelatoriosController {
  constructor(private readonly service: RelatoriosService) {}

  @Get('vendas')
  vendas(@UsuarioId() usuarioId: number) {
    return this.service.vendas(usuarioId);
  }
}
