import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Médicos')
@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear nuevo médico (Solo Admin)' })
  @ApiResponse({ status: 201, description: 'Médico creado exitosamente' })
  @ApiResponse({ status: 409, description: 'Cédula o email ya registrado' })
  create(@Body() createDoctorDto: CreateDoctorDto) {
    return this.doctorsService.create(createDoctorDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar todos los médicos (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de médicos' })
  findAll() {
    return this.doctorsService.findAll();
  }

  @Get('me')
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Obtener perfil del doctor actual' })
  @ApiResponse({ status: 200, description: 'Perfil del doctor' })
  getMyProfile(@CurrentUser() user: any) {
    return this.doctorsService.findByUserId(user.userId);
  }

  @Get('consultorio/:consultorioId')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar médicos por consultorio (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de médicos del consultorio' })
  findByConsultorio(@Param('consultorioId') consultorioId: string) {
    return this.doctorsService.findByConsultorio(consultorioId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  @ApiOperation({ summary: 'Obtener médico por ID' })
  @ApiResponse({ status: 200, description: 'Médico encontrado' })
  @ApiResponse({ status: 404, description: 'Médico no encontrado' })
  findOne(@Param('id') id: string) {
    return this.doctorsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar médico (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Médico actualizado' })
  update(@Param('id') id: string, @Body() updateDoctorDto: UpdateDoctorDto) {
    return this.doctorsService.update(id, updateDoctorDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar médico (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Médico eliminado' })
  async remove(@Param('id') id: string) {
    await this.doctorsService.remove(id);
    return { message: 'Médico eliminado exitosamente' };
  }
}
