import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consulta } from './entities/consulta.entity';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { PatientsService } from '../patients/patients.service';
import { DoctorsService } from '../doctors/doctors.service';

@Injectable()
export class ConsultasService {
  constructor(
    @InjectRepository(Consulta)
    private consultaRepository: Repository<Consulta>,
    private patientsService: PatientsService,
    private doctorsService: DoctorsService,
  ) {}

  async create(createConsultaDto: CreateConsultaDto, doctorUserId: string): Promise<Consulta> {
    // Verificar que el paciente existe
    await this.patientsService.findOne(createConsultaDto.patientId);

    // Obtener el doctor que está creando la consulta
    const doctor = await this.doctorsService.findByUserId(doctorUserId);

    const consulta = this.consultaRepository.create({
      ...createConsultaDto,
      doctorId: doctor.id,
    });

    return this.consultaRepository.save(consulta);
  }

  async findAll(): Promise<Consulta[]> {
    return this.consultaRepository.find({
      order: { fechaConsulta: 'DESC' },
    });
  }

  async findByPatient(patientId: string): Promise<Consulta[]> {
    return this.consultaRepository.find({
      where: { patientId },
      order: { fechaConsulta: 'DESC' },
    });
  }

  async findByDoctor(doctorId: string): Promise<Consulta[]> {
    return this.consultaRepository.find({
      where: { doctorId },
      order: { fechaConsulta: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Consulta> {
    const consulta = await this.consultaRepository.findOne({
      where: { id },
    });

    if (!consulta) {
      throw new NotFoundException('Consulta no encontrada');
    }

    return consulta;
  }

  async update(
    id: string,
    updateConsultaDto: UpdateConsultaDto,
    doctorUserId: string,
  ): Promise<Consulta> {
    const consulta = await this.findOne(id);
    const doctor = await this.doctorsService.findByUserId(doctorUserId);

    // Verificar que el doctor sea el propietario de la consulta
    if (consulta.doctorId !== doctor.id) {
      throw new ForbiddenException('No tienes permiso para editar esta consulta');
    }

    Object.assign(consulta, updateConsultaDto);
    return this.consultaRepository.save(consulta);
  }

  async remove(id: string, doctorUserId: string): Promise<void> {
    const consulta = await this.findOne(id);
    const doctor = await this.doctorsService.findByUserId(doctorUserId);

    // Verificar que el doctor sea el propietario de la consulta
    if (consulta.doctorId !== doctor.id) {
      throw new ForbiddenException('No tienes permiso para eliminar esta consulta');
    }

    await this.consultaRepository.remove(consulta);
  }

  async findMyConsultas(doctorUserId: string): Promise<Consulta[]> {
    const doctor = await this.doctorsService.findByUserId(doctorUserId);
    return this.findByDoctor(doctor.id);
  }
}
