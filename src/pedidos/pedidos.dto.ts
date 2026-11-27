import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
export class ItemDto {
  @IsInt() @Min(1) guitarraId: number;
  @IsInt() @Min(1) @Max(10000) quantidade: number;
}
export class PedidoDto {
  @IsString() @Matches(/\S/) @MaxLength(120) cliente: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ArrayUnique((item: ItemDto) => item?.guitarraId)
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  itens: ItemDto[];
}
