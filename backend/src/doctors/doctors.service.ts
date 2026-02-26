import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';
import { Consultorio } from '../consultorios/entities/consultorio.entity';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    @InjectRepository(Consultorio)
    private consultorioRepository: Repository<Consultorio>,
    private usersService: UsersService,
  ) {}

  async create(createDoctorDto: CreateDoctorDto): Promise<Doctor> {
    // Verificar si la cédula ya existe
    const existingDoctor = await this.doctorRepository.findOne({
      where: { cedula: createDoctorDto.cedula },
    });

    if (existingDoctor) {
      throw new ConflictException('La cédula ya está registrada');
    }

    // Si se proporciona un consultorioId, verificar que exista y esté activo
    if (createDoctorDto.consultorioId) {
      const consultorio = await this.consultorioRepository.findOne({
        where: { id: createDoctorDto.consultorioId },
      });

      if (!consultorio) {
        throw new BadRequestException('El consultorio especificado no existe');
      }

      if (!consultorio.isActive) {
        throw new BadRequestException('El consultorio especificado no está activo');
      }
    } else {
      // Si no se proporciona consultorioId, no permitir crear el doctor
      throw new BadRequestException('Debe seleccionar un consultorio para crear el médico');
    }

    // Crear usuario asociado
    const user = await this.usersService.create({
      email: createDoctorDto.email,
      password: createDoctorDto.password,
      role: UserRole.DOCTOR,
    });

    // Crear doctor
    const doctor = this.doctorRepository.create({
      nombre: createDoctorDto.nombre,
      apellido: createDoctorDto.apellido,
      cedula: createDoctorDto.cedula,
      especialidad: createDoctorDto.especialidad,
      telefono: createDoctorDto.telefono,
      direccion: createDoctorDto.direccion,
      fotoUrl: createDoctorDto.fotoUrl,
      userId: user.id,
      consultorioId: createDoctorDto.consultorioId,
    });

    return this.doctorRepository.save(doctor);
  }

  async findAll(): Promise<Doctor[]> {
    return this.doctorRepository.find({
      relations: ['user', 'consultorio'],
    });
  }

  async findOne(id: string): Promise<Doctor> {
    const doctor = await this.doctorRepository.findOne({
      where: { id },
      relations: ['user', 'consultorio'],
    });

    if (!doctor) {
      throw new NotFoundException('Doctor no encontrado');
    }

    return doctor;
  }

  async findByUserId(userId: string): Promise<Doctor> {
    const doctor = await this.doctorRepository.findOne({
      where: { userId },
      relations: ['consultorio'],
    });

    if (!doctor) {
      throw new NotFoundException('Perfil de doctor no encontrado');
    }

    return doctor;
  }

  async update(id: string, updateDoctorDto: UpdateDoctorDto): Promise<Doctor> {
    // Verificar que el doctor existe
    const doctor = await this.findOne(id);

    // Preparar los datos de actualización
    const updateData: any = {};

    // Si se proporciona un consultorioId, verificar que exista y esté activo
    if (updateDoctorDto.consultorioId !== undefined) {
      const consultorioIdValue = updateDoctorDto.consultorioId === '' || updateDoctorDto.consultorioId === null ? null : updateDoctorDto.consultorioId;
      
      if (consultorioIdValue !== null) {
        const consultorio = await this.consultorioRepository.findOne({
          where: { id: consultorioIdValue },
        });

        if (!consultorio) {
          throw new BadRequestException('El consultorio especificado no existe');
        }

        if (!consultorio.isActive) {
          throw new BadRequestException('El consultorio especificado no está activo');
        }
      }
      
      // Siempre actualizar consultorioId, incluso si es null (para permitir quitar el consultorio)
      updateData.consultorioId = consultorioIdValue;
    }

    // Agregar otros campos si están presentes
    if (updateDoctorDto.nombre !== undefined) updateData.nombre = updateDoctorDto.nombre;
    if (updateDoctorDto.apellido !== undefined) updateData.apellido = updateDoctorDto.apellido;
    if (updateDoctorDto.especialidad !== undefined) updateData.especialidad = updateDoctorDto.especialidad;
    if (updateDoctorDto.telefono !== undefined) updateData.telefono = updateDoctorDto.telefono;
    if (updateDoctorDto.direccion !== undefined) updateData.direccion = updateDoctorDto.direccion;
    if (updateDoctorDto.fotoUrl !== undefined) updateData.fotoUrl = updateDoctorDto.fotoUrl;

    // Usar update() para forzar la actualización en la base de datos
    await this.doctorRepository.update(id, updateData);

    // Retornar el doctor actualizado con sus relaciones
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const doctor = await this.findOne(id);

    // Desactivar el usuario asociado
    await this.usersService.deactivate(doctor.userId);

    // Eliminar el doctor
    await this.doctorRepository.remove(doctor);
  }

  async findByConsultorio(consultorioId: string): Promise<Doctor[]> {
    return this.doctorRepository.find({
      where: { consultorioId },
      relations: ['user'],
    });
  }
}
