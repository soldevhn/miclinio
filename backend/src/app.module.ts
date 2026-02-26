import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DoctorsModule } from './doctors/doctors.module';
import { ConsultoriosModule } from './consultorios/consultorios.module';
import { PatientsModule } from './patients/patients.module';
import { ConsultasModule } from './consultas/consultas.module';
import { UploadsModule } from './uploads/uploads.module';
import { SeedDataModule } from './seed-data/seed-data.module';
import { User } from './users/entities/user.entity';
import { Doctor } from './doctors/entities/doctor.entity';
import { Consultorio } from './consultorios/entities/consultorio.entity';
import { Patient } from './patients/entities/patient.entity';
import { Consulta } from './consultas/entities/consulta.entity';
import { SeedService } from './seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DATABASE_PATH || './database.sqlite',
      entities: [User, Doctor, Consultorio, Patient, Consulta],
      synchronize: true, // ⚠️ En producción, usar migraciones en lugar de synchronize
      logging: false,
    }),
    TypeOrmModule.forFeature([User]),
    AuthModule,
    UsersModule,
    DoctorsModule,
    ConsultoriosModule,
    PatientsModule,
    ConsultasModule,
    UploadsModule,
    SeedDataModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
