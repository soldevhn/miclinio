import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ConsultasService } from './consultas.service';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Consultas Médicas')
@Controller('consultas')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Post()
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Crear nueva consulta médica (Solo Doctor)' })
  @ApiResponse({ status: 201, description: 'Consulta creada exitosamente' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado' })
  create(@Body() createConsultaDto: CreateConsultaDto, @CurrentUser() user: any) {
    return this.consultasService.create(createConsultaDto, user.userId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar todas las consultas (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de consultas' })
  findAll() {
    return this.consultasService.findAll();
  }

  @Get('my-consultas')
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Obtener mis consultas como doctor' })
  @ApiResponse({ status: 200, description: 'Lista de mis consultas' })
  findMyConsultas(@CurrentUser() user: any) {
    return this.consultasService.findMyConsultas(user.userId);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener historial de consultas de un paciente' })
  @ApiResponse({ status: 200, description: 'Historial de consultas del paciente' })
  findByPatient(@Param('patientId') patientId: string) {
    return this.consultasService.findByPatient(patientId);
  }

  @Get('doctor/:doctorId')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener consultas por doctor (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Consultas del doctor' })
  findByDoctor(@Param('doctorId') doctorId: string) {
    return this.consultasService.findByDoctor(doctorId);
  }

  @Get(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener consulta por ID' })
  @ApiResponse({ status: 200, description: 'Consulta encontrada' })
  @ApiResponse({ status: 404, description: 'Consulta no encontrada' })
  findOne(@Param('id') id: string) {
    return this.consultasService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Actualizar consulta (Solo el doctor que la creó)' })
  @ApiResponse({ status: 200, description: 'Consulta actualizada' })
  @ApiResponse({ status: 403, description: 'No tienes permiso para editar esta consulta' })
  update(
    @Param('id') id: string,
    @Body() updateConsultaDto: UpdateConsultaDto,
    @CurrentUser() user: any,
  ) {
    return this.consultasService.update(id, updateConsultaDto, user.userId);
  }

  @Delete(':id')
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Eliminar consulta (Solo el doctor que la creó)' })
  @ApiResponse({ status: 200, description: 'Consulta eliminada' })
  @ApiResponse({ status: 403, description: 'No tienes permiso para eliminar esta consulta' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    await this.consultasService.remove(id, user.userId);
    return { message: 'Consulta eliminada exitosamente' };
  }
}
