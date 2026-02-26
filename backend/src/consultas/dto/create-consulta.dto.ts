import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsArray,
} from 'class-validator';

export class CreateConsultaDto {
  @ApiProperty({ example: 'uuid-del-paciente' })
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({
    example: '2026-01-21',
    description: 'Fecha de la consulta',
  })
  @IsNotEmpty()
  fechaConsulta: Date;

  @ApiProperty({
    example: 'Paciente refiere dolor de cabeza desde hace 3 días, de intensidad moderada...',
    description: 'Historia de Enfermedad Actual',
  })
  @IsString()
  @IsNotEmpty()
  hea: string;

  @ApiProperty({
    example: 'Presión arterial: 120/80, Temperatura: 36.5°C, Buen estado general...',
    description: 'Hallazgos del examen físico',
  })
  @IsString()
  @IsNotEmpty()
  examenFisico: string;

  @ApiProperty({
    example: 'Cefalea tensional',
    description: 'Diagnóstico',
  })
  @IsString()
  @IsNotEmpty()
  diagnostico: string;

  @ApiProperty({
    example: 'Ibuprofeno 400mg cada 8 horas por 5 días. Reposo relativo.',
    description: 'Tratamiento prescrito',
  })
  @IsString()
  @IsNotEmpty()
  tratamiento: string;

  @ApiProperty({ example: 'Control en 7 días', required: false })
  @IsString()
  @IsOptional()
  observaciones?: string;

  // Signos vitales opcionales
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

  @ApiProperty({
    example: ['/uploads/examen-sangre.pdf', '/uploads/rayos-x.jpg'],
    description: 'URLs de archivos de exámenes médicos (PDFs, imágenes, etc.)',
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  examenes?: string[];
}
