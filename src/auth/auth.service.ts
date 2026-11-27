import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';
@Injectable()
export class AuthService {
  constructor(
    private db: PrismaService,
    private jwt: JwtService,
  ) {}
  async register(dto: RegisterDto) {
    if (Buffer.byteLength(dto.senha) > 72)
      throw new BadRequestException('Use uma senha de até 72 bytes.');
    return this.db.usuario.create({
      data: {
        nome: dto.nome.trim(),
        email: dto.email.toLowerCase(),
        senha: await bcrypt.hash(dto.senha, 12),
      },
      select: { id: true, nome: true, email: true },
    });
  }
  async login(dto: LoginDto) {
    const usuario = await this.db.usuario.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (
      !usuario ||
      Buffer.byteLength(dto.senha) > 72 ||
      !(await bcrypt.compare(dto.senha, usuario.senha))
    )
      throw new UnauthorizedException('E-mail ou senha incorretos.');
    return { access_token: await this.jwt.signAsync({ sub: usuario.id }) };
  }
}
