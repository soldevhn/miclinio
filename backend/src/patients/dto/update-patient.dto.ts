// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsEmail, IsInt, IsOptional, Min, Max, IsUUID } from 'class-validator';

export class UpdatePatientDto {
  @ApiProperty({ example: 'María', required: false })
  @IsString()
  @IsOptional()
  nombre?: string;

  @ApiProperty({ example: 'González', required: false })
  @IsString()
  @IsOptional()
  apellido?: string;

  @ApiProperty({ example: 35, required: false })
  @IsInt()
  @Min(0)
  @Max(150)
  @IsOptional()
  edad?: number;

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

  @ApiProperty({ example: 'Hipertensión, Diabetes tipo 2', required: false })
  @IsString()
  @IsOptional()
  apd?: string;

  @ApiProperty({ example: 'Penicilina, Polen', required: false })
  @IsString()
  @IsOptional()
  alergias?: string;

  @ApiProperty({ example: '/uploads/file-1234567890-123456789.jpg', required: false })
  @IsString()
  @IsOptional()
  fotoUrl?: string;

  @ApiProperty({
    example: 'uuid-del-consultorio',
    description: 'ID del consultorio al que pertenece el paciente',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  consultorioId?: string;
}
