import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const erros: Record<string, [number, string]> = {
      P2002: [409, 'Já existe um registro com esses dados.'],
      P2003: [409, 'Este registro está em uso.'],
      P2025: [404, 'Registro não encontrado.'],
      P2034: [409, 'Outra operação alterou estes dados. Tente novamente.'],
    };
    const [statusCode, message] = erros[error.code] ?? [500, 'Erro interno.'];
    if (statusCode === 500) Logger.error(error.code, 'Prisma');
    host.switchToHttp().getResponse().status(statusCode).json({ statusCode, message });
  }
}
