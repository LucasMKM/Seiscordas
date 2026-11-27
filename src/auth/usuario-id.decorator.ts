import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Entrega ao controller o id do vendedor autenticado (campo `sub` do JWT). */
export const UsuarioId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().usuarioId as number,
);
