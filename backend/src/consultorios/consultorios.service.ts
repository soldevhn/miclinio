import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consultorio } from './entities/consultorio.entity';
import { CreateConsultorioDto } from './dto/create-consultorio.dto';
import { UpdateConsultorioDto } from './dto/update-consultorio.dto';
import { Patient } from '../patients/entities/patient.entity';

@Injectable()
export class ConsultoriosService {
  constructor(
    @InjectRepository(Consultorio)
    private consultorioRepository: Repository<Consultorio>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
  ) {}

  async create(createConsultorioDto: CreateConsultorioDto): Promise<Consultorio> {
    const consultorio = this.consultorioRepository.create(createConsultorioDto);
    return this.consultorioRepository.save(consultorio);
  }

  async findAll(): Promise<Consultorio[]> {
    return this.consultorioRepository.find({
      relations: ['doctors'],
    });
  }

  async findAllActive(): Promise<Consultorio[]> {
    return this.consultorioRepository.find({
      where: { isActive: true },
      relations: ['doctors'],
    });
  }

  async findOne(id: string): Promise<Consultorio> {
    const consultorio = await this.consultorioRepository.findOne({
      where: { id },
      relations: ['doctors', 'doctors.user'],
    });

    if (!consultorio) {
      throw new NotFoundException('Consultorio no encontrado');
    }

    return consultorio;
  }

  async update(id: string, updateConsultorioDto: UpdateConsultorioDto): Promise<Consultorio> {
    const consultorio = await this.findOne(id);
    Object.assign(consultorio, updateConsultorioDto);
    return this.consultorioRepository.save(consultorio);
  }

  async remove(id: string): Promise<void> {
    const consultorio = await this.findOne(id);
    await this.consultorioRepository.remove(consultorio);
  }

  async findPatients(id: string): Promise<Patient[]> {
    const consultorio = await this.consultorioRepository.findOne({
      where: { id },
    });

    if (!consultorio) {
      throw new NotFoundException('Consultorio no encontrado');
    }

    return this.patientRepository.find({
      where: { consultorioId: id },
      order: { nombre: 'ASC' },
    });
  }
}
