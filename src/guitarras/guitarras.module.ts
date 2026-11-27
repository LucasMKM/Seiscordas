import { Module } from '@nestjs/common';
import { GuitarrasController } from './guitarras.controller';
import { GuitarrasService } from './guitarras.service';
@Module({ controllers: [GuitarrasController], providers: [GuitarrasService] })
export class GuitarrasModule {}
