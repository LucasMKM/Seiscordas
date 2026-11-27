import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
export class LoginDto {
  @IsEmail() @MaxLength(254) email: string;
  @IsString() @Length(6, 72) senha: string;
}
export class RegisterDto extends LoginDto {
  @IsString() @Matches(/\S/) @MaxLength(120) nome: string;
}
