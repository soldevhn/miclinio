import { Controller, Post, Delete, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SeedDataService } from './seed-data.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('🌱 Seed Data (Solo para desarrollo)')
@Controller('seed')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SeedDataController {
  constructor(private readonly seedDataService: SeedDataService) {}

  @Post('full')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Cargar datos de prueba completos',
    description:
      'Inserta usuarios, doctores, consultorios, pacientes y consultas de prueba. Incluye datos variados para testing completo.',
  })
  @ApiResponse({ status: 201, description: 'Datos cargados exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo administradores' })
  async seedFullData() {
    return this.seedDataService.loadFullDataset();
  }

  @Post('minimal')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Cargar datos mínimos de prueba',
    description:
      'Inserta solo 1 admin, 1 doctor, 1 consultorio y 1 paciente. Ideal para pruebas básicas.',
  })
  @ApiResponse({ status: 201, description: 'Datos mínimos cargados exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo administradores' })
  async seedMinimalData() {
    return this.seedDataService.loadMinimalDataset();
  }

  @Delete('clean')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Limpiar toda la base de datos',
    description:
      'Elimina TODOS los datos excepto el usuario administrador principal (admin@hospital.com). ⚠️ USAR CON PRECAUCIÓN',
  })
  @ApiResponse({ status: 200, description: 'Base de datos limpiada exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo administradores' })
  async cleanDatabase() {
    return this.seedDataService.cleanDatabase();
  }

  @Post('images/:dataset')
  @Roles(UserRole.ADMIN)
  @ApiParam({
    name: 'dataset',
    enum: ['full', 'minimal'],
    description: 'Dataset para el cual copiar imágenes de ejemplo',
  })
  @ApiOperation({
    summary: 'Copiar imágenes de ejemplo a uploads',
    description:
      'Copia las imágenes de la carpeta seed-data/images a la carpeta uploads para simular archivos subidos.',
  })
  @ApiResponse({ status: 201, description: 'Imágenes copiadas exitosamente' })
  async copyImages(@Param('dataset') dataset: 'full' | 'minimal') {
    return this.seedDataService.copyImages(dataset);
  }
}
