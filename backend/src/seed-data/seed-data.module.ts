import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedDataController } from './seed-data.controller';
import { SeedDataService } from './seed-data.service';
import { User } from '../users/entities/user.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Consultorio } from '../consultorios/entities/consultorio.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Consulta } from '../consultas/entities/consulta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Doctor, Consultorio, Patient, Consulta])],
  controllers: [SeedDataController],
  providers: [SeedDataService],
})
export class SeedDataModule {}
