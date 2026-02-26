import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ConsultoriosService } from './consultorios.service';
import { CreateConsultorioDto } from './dto/create-consultorio.dto';
import { UpdateConsultorioDto } from './dto/update-consultorio.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Consultorios')
@Controller('consultorios')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ConsultoriosController {
  constructor(private readonly consultoriosService: ConsultoriosService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear nuevo consultorio (Solo Admin)' })
  @ApiResponse({ status: 201, description: 'Consultorio creado exitosamente' })
  create(@Body() createConsultorioDto: CreateConsultorioDto) {
    return this.consultoriosService.create(createConsultorioDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  @ApiOperation({ summary: 'Listar todos los consultorios' })
  @ApiResponse({ status: 200, description: 'Lista de consultorios' })
  findAll() {
    return this.consultoriosService.findAll();
  }

  @Get('active')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  @ApiOperation({ summary: 'Listar consultorios activos' })
  @ApiResponse({ status: 200, description: 'Lista de consultorios activos' })
  findAllActive() {
    return this.consultoriosService.findAllActive();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  @ApiOperation({ summary: 'Obtener consultorio por ID' })
  @ApiResponse({ status: 200, description: 'Consultorio encontrado' })
  @ApiResponse({ status: 404, description: 'Consultorio no encontrado' })
  findOne(@Param('id') id: string) {
    return this.consultoriosService.findOne(id);
  }

  @Get(':id/patients')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  @ApiOperation({ summary: 'Obtener pacientes de un consultorio' })
  @ApiResponse({ status: 200, description: 'Lista de pacientes del consultorio' })
  @ApiResponse({ status: 404, description: 'Consultorio no encontrado' })
  findPatients(@Param('id') id: string) {
    return this.consultoriosService.findPatients(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar consultorio (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Consultorio actualizado' })
  update(@Param('id') id: string, @Body() updateConsultorioDto: UpdateConsultorioDto) {
    return this.consultoriosService.update(id, updateConsultorioDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar consultorio (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Consultorio eliminado' })
  async remove(@Param('id') id: string) {
    await this.consultoriosService.remove(id);
    return { message: 'Consultorio eliminado exitosamente' };
  }
}
