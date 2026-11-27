import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { GuitarrasModule } from './guitarras/guitarras.module';
import { PedidosModule } from './pedidos/pedidos.module';
import { PrismaFilter } from './prisma/prisma.filter';
import { PrismaModule } from './prisma/prisma.module';
import { RelatoriosModule } from './relatorios/relatorios.module';

@Module({
  imports: [PrismaModule, AuthModule, GuitarrasModule, PedidosModule, RelatoriosModule],
  providers: [{ provide: APP_FILTER, useClass: PrismaFilter }],
})
export class AppModule {}
