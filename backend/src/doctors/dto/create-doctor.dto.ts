import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEmail, IsUUID, IsOptional } from 'class-validator';

export class CreateDoctorDto {
  @ApiProperty({ example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  apellido: string;

  @ApiProperty({ example: '1234567' })
  @IsString()
  @IsNotEmpty()
  cedula: string;

  @ApiProperty({ example: 'Cardiología' })
  @IsString()
  @IsNotEmpty()
  especialidad: string;

  @ApiProperty({ example: '+123456789', required: false })
  @IsString()
  @IsOptional()
  telefono?: string;

  @ApiProperty({ example: 'Calle Principal #123', required: false })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiProperty({ example: '/uploads/file-1234567890-123456789.jpg', required: false })
  @IsString()
  @IsOptional()
  fotoUrl?: string;

  @ApiProperty({ example: 'doctor@hospital.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'uuid-del-consultorio', required: false })
  @IsUUID()
  @IsOptional()
  consultorioId?: string;
}
