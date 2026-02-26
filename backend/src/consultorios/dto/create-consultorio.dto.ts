import { ApiProperty } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateConsultorioDto {
  @ApiProperty({ example: 'Consultorio Central' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Av. Principal #456', required: false })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiProperty({ example: '+123456789', required: false })
  @IsString()
  @IsOptional()
  telefono?: string;

  @ApiProperty({ example: 'Consultorio médico general', required: false })
  @IsString()
  @IsOptional()
  descripcion?: string;
}
