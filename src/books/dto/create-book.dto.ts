import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ example: 'O‘tkan kunlar' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 'Abdulla Qodiriy' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  author: string;
}
