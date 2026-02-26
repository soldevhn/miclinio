// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class UpdateConsultaDto {
  @ApiProperty({ example: '2026-01-21', required: false })
  @IsOptional()
  fechaConsulta?: Date;

  @ApiProperty({ example: 'Historia actualizada...', required: false })
  @IsString()
  @IsOptional()
  hea?: string;

  @ApiProperty({ example: 'Examen físico actualizado...', required: false })
  @IsString()
  @IsOptional()
  examenFisico?: string;

  @ApiProperty({ example: 'Diagnóstico actualizado', required: false })
  @IsString()
  @IsOptional()
  diagnostico?: string;

  @ApiProperty({ example: 'Tratamiento actualizado', required: false })
  @IsString()
  @IsOptional()
  tratamiento?: string;

  @ApiProperty({ example: 'Observaciones actualizadas', required: false })
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiProperty({ example: 36.5, required: false })
  @IsNumber()
  @Min(30)
  @Max(45)
  @IsOptional()
  temperatura?: number;

  @ApiProperty({ example: 120, required: false })
  @IsNumber()
  @Min(50)
  @Max(250)
  @IsOptional()
  presionSistolica?: number;

  @ApiProperty({ example: 80, required: false })
  @IsNumber()
  @Min(30)
  @Max(150)
  @IsOptional()
  presionDiastolica?: number;

  @ApiProperty({ example: 72, required: false })
  @IsNumber()
  @Min(40)
  @Max(200)
  @IsOptional()
  frecuenciaCardiaca?: number;

  @ApiProperty({ example: 16, required: false })
  @IsNumber()
  @Min(8)
  @Max(40)
  @IsOptional()
  frecuenciaRespiratoria?: number;

  @ApiProperty({ example: 70.5, required: false })
  @IsNumber()
  @Min(1)
  @Max(300)
  @IsOptional()
  peso?: number;

  @ApiProperty({ example: 1.75, required: false })
  @IsNumber()
  @Min(0.3)
  @Max(2.5)
  @IsOptional()
  talla?: number;
}
