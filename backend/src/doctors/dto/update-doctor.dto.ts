// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, ValidateIf } from 'class-validator';

export class UpdateDoctorDto {
  @ApiProperty({ example: 'Juan', required: false })
  @IsString()
  @IsOptional()
  nombre?: string;

  @ApiProperty({ example: 'Pérez', required: false })
  @IsString()
  @IsOptional()
  apellido?: string;

  @ApiProperty({ example: 'Cardiología', required: false })
  @IsString()
  @IsOptional()
  especialidad?: string;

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

  @ApiProperty({ example: 'uuid-del-consultorio', required: false, nullable: true })
  @ValidateIf((o) => o.consultorioId !== null && o.consultorioId !== undefined && o.consultorioId !== '')
  @IsUUID(undefined, { message: 'consultorioId debe ser un UUID válido' })
  @IsOptional()
  consultorioId?: string | null;
}
