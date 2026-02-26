import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsEmail,
  IsInt,
  IsOptional,
  Min,
  Max,
  IsUUID,
} from 'class-validator';

export class CreatePatientDto {
  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'González', required: false })
  @IsString()
  @IsOptional()
  apellido?: string;

  @ApiProperty({ example: '9876543' })
  @IsString()
  @IsNotEmpty()
  identificacion: string;

  @ApiProperty({ example: 35 })
  @IsInt()
  @Min(0)
  @Max(150)
  @IsNotEmpty()
  edad: number;

  @ApiProperty({ example: '+987654321', required: false })
  @IsString()
  @IsOptional()
  telefono?: string;

  @ApiProperty({ example: 'maria@email.com', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'Calle Secundaria #789', required: false })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiProperty({ example: 'F', required: false })
  @IsString()
  @IsOptional()
  sexo?: string;

  @ApiProperty({ example: '1988-05-15', required: false })
  @IsOptional()
  fechaNacimiento?: Date;

  @ApiProperty({ example: '/uploads/file-1234567890-123456789.jpg', required: false })
  @IsString()
  @IsOptional()
  fotoUrl?: string;

  @ApiProperty({
    example: 'Hipertensión, Diabetes tipo 2',
    description: 'Antecedentes Patológicos (enfermedades previas)',
    required: false,
  })
  @IsString()
  @IsOptional()
  apd?: string;

  @ApiProperty({
    example: 'Penicilina, Polen',
    description: 'Alergias conocidas',
    required: false,
  })
  @IsString()
  @IsOptional()
  alergias?: string;

  @ApiProperty({
    example: 'uuid-del-consultorio',
    description: 'ID del consultorio al que pertenece el paciente',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  consultorioId?: string;
}
