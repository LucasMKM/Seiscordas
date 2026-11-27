import { IsInt, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
export class CreateGuitarraDto {
  @IsString() @Matches(/\S/) @MaxLength(120) modelo: string;
  @IsInt() @Min(1) @Max(100000000) precoCentavos: number;
  @IsInt() @Min(0) @Max(1000000) estoque: number;
}
export class UpdateGuitarraDto extends PartialType(CreateGuitarraDto, {
  skipNullProperties: false,
}) {}
