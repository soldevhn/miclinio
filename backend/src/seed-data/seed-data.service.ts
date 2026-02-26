/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { User, UserRole } from '../users/entities/user.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Consultorio } from '../consultorios/entities/consultorio.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Consulta } from '../consultas/entities/consulta.entity';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SeedDataService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    @InjectRepository(Consultorio)
    private consultorioRepository: Repository<Consultorio>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(Consulta)
    private consultaRepository: Repository<Consulta>,
  ) {}

  async loadFullDataset() {
    const dataPath = path.join(__dirname, '../../seed-data/full-dataset.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    const results = {
      users: 0,
      doctors: 0,
      consultorios: 0,
      patients: 0,
      consultas: 0,
    };

    // Crear usuarios
    for (const userData of data.users) {
      const existing = await this.userRepository.findOne({ where: { email: userData.email } });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = this.userRepository.create({
          ...userData,
          password: hashedPassword,
        });
        await this.userRepository.save(user);
        results.users++;
      }
    }

    // Crear consultorios
    for (const consultorioData of data.consultorios) {
      const existing = await this.consultorioRepository.findOne({
        where: { nombre: consultorioData.nombre },
      });
      if (!existing) {
        const consultorio = this.consultorioRepository.create(consultorioData);
        await this.consultorioRepository.save(consultorio);
        results.consultorios++;
      }
    }

    // Crear doctores
    for (const doctorData of data.doctors) {
      const existing = await this.doctorRepository.findOne({
        where: { cedula: doctorData.cedula },
      });
      if (!existing) {
        const user = await this.userRepository.findOne({ where: { email: doctorData.userEmail } });
        const consultorio = await this.consultorioRepository.findOne({
          where: { nombre: doctorData.consultorioNombre },
        });

        if (user) {
          const doctor = this.doctorRepository.create({
            nombre: doctorData.nombre,
            apellido: doctorData.apellido,
            cedula: doctorData.cedula,
            especialidad: doctorData.especialidad,
            telefono: doctorData.telefono,
            direccion: doctorData.direccion,
            userId: user.id,
            consultorioId: consultorio?.id,
          });
          await this.doctorRepository.save(doctor);
          results.doctors++;
        }
      }
    }

    // Crear pacientes
    for (const patientData of data.patients) {
      const existing = await this.patientRepository.findOne({
        where: { identificacion: patientData.identificacion },
      });
      if (!existing) {
        let consultorioId = null;
        if (patientData.consultorioNombre) {
          const consultorio = await this.consultorioRepository.findOne({
            where: { nombre: patientData.consultorioNombre },
          });
          consultorioId = consultorio?.id;
        }
        const patient = this.patientRepository.create({
          ...patientData,
          consultorioId,
        });
        await this.patientRepository.save(patient);
        results.patients++;
      }
    }

    // Crear consultas
    for (const consultaData of data.consultas) {
      const doctor = await this.doctorRepository.findOne({
        where: { cedula: consultaData.doctorCedula },
      });
      const patient = await this.patientRepository.findOne({
        where: { identificacion: consultaData.patientIdentificacion },
      });

      if (doctor && patient) {
        const consulta = this.consultaRepository.create({
          patientId: patient.id,
          doctorId: doctor.id,
          fechaConsulta: new Date(consultaData.fechaConsulta),
          hea: consultaData.hea,
          examenFisico: consultaData.examenFisico,
          diagnostico: consultaData.diagnostico,
          tratamiento: consultaData.tratamiento,
          observaciones: consultaData.observaciones,
          temperatura: consultaData.temperatura,
          presionSistolica: consultaData.presionSistolica,
          presionDiastolica: consultaData.presionDiastolica,
          frecuenciaCardiaca: consultaData.frecuenciaCardiaca,
          frecuenciaRespiratoria: consultaData.frecuenciaRespiratoria,
          peso: consultaData.peso,
          talla: consultaData.talla,
          archivosAdjuntos: consultaData.archivosAdjuntos,
          examenes: consultaData.examenes,
        });
        await this.consultaRepository.save(consulta);
        results.consultas++;
      }
    }

    // Copiar automáticamente las imágenes de ejemplo
    const imagesResult = await this.copyImages('full');

    return {
      message: 'Datos completos cargados exitosamente',
      results,
      images: imagesResult,
    };
  }

  async loadMinimalDataset() {
    const dataPath = path.join(__dirname, '../../seed-data/minimal-dataset.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    const results = {
      users: 0,
      doctors: 0,
      consultorios: 0,
      patients: 0,
    };

    // Crear usuarios
    for (const userData of data.users) {
      const existing = await this.userRepository.findOne({ where: { email: userData.email } });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = this.userRepository.create({
          ...userData,
          password: hashedPassword,
        });
        await this.userRepository.save(user);
        results.users++;
      }
    }

    // Crear consultorio
    const consultorioData = data.consultorio;
    const existingConsultorio = await this.consultorioRepository.findOne({
      where: { nombre: consultorioData.nombre },
    });
    if (!existingConsultorio) {
      const consultorio = this.consultorioRepository.create(consultorioData);
      await this.consultorioRepository.save(consultorio);
      results.consultorios++;
    }

    // Crear doctor
    const doctorData = data.doctor;
    const existingDoctor = await this.doctorRepository.findOne({
      where: { cedula: doctorData.cedula },
    });
    if (!existingDoctor) {
      const user = await this.userRepository.findOne({ where: { email: doctorData.userEmail } });
      const consultorio = await this.consultorioRepository.findOne({
        where: { nombre: doctorData.consultorioNombre },
      });

      if (user) {
        const doctor = this.doctorRepository.create({
          nombre: doctorData.nombre,
          apellido: doctorData.apellido,
          cedula: doctorData.cedula,
          especialidad: doctorData.especialidad,
          telefono: doctorData.telefono,
          direccion: doctorData.direccion,
          userId: user.id,
          consultorioId: consultorio?.id,
        });
        await this.doctorRepository.save(doctor);
        results.doctors++;
      }
    }

    // Crear paciente
    const patientData = data.patient;
    const existingPatient = await this.patientRepository.findOne({
      where: { identificacion: patientData.identificacion },
    });
    if (!existingPatient) {
      let consultorioId = null;
      if (patientData.consultorioNombre) {
        const consultorio = await this.consultorioRepository.findOne({
          where: { nombre: patientData.consultorioNombre },
        });
        consultorioId = consultorio?.id;
      }
      const patient = this.patientRepository.create({
        ...patientData,
        consultorioId,
      });
      await this.patientRepository.save(patient);
      results.patients++;
    }

    // Copiar automáticamente las imágenes de ejemplo
    const imagesResult = await this.copyImages('minimal');

    return {
      message: 'Datos mínimos cargados exitosamente',
      results,
      images: imagesResult,
    };
  }

  async cleanDatabase() {
    // Eliminar consultas (usando clear para eliminar todas)
    await this.consultaRepository.clear();
    const consultasCount = 0; // Ya eliminadas todas

    // Eliminar pacientes
    await this.patientRepository.clear();
    const patientsCount = 0;

    // Eliminar doctores
    await this.doctorRepository.clear();
    const doctorsCount = 0;

    // Eliminar consultorios
    await this.consultorioRepository.clear();
    const consultoriosCount = 0;

    // Eliminar usuarios excepto admin principal
    const usersDeleted = await this.userRepository
      .createQueryBuilder()
      .delete()
      .where('email != :email', { email: 'admin@hospital.com' })
      .execute();

    return {
      message: 'Base de datos limpiada exitosamente (excepto admin principal)',
      deleted: {
        consultas: 'todas',
        patients: 'todos',
        doctors: 'todos',
        consultorios: 'todos',
        users: usersDeleted.affected || 0,
      },
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async copyImages(dataset: 'full' | 'minimal') {
    const sourcePath = path.join(__dirname, '../../seed-data/images');
    const destPath = path.join(__dirname, '../../uploads');

    // Asegurar que existe la carpeta uploads
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }

    // Verificar si existe la carpeta de imágenes
    if (!fs.existsSync(sourcePath)) {
      return {
        message: 'No hay imágenes de ejemplo para copiar',
        copied: [],
        count: 0,
        warning: 'La carpeta seed-data/images no existe. Coloca ahí las imágenes de ejemplo.',
      };
    }

    const files = fs.readdirSync(sourcePath);
    const copied = [];
    const skipped = [];

    for (const file of files) {
      // Ignorar el README.md
      if (file === 'README.md') continue;

      const sourceFile = path.join(sourcePath, file);
      const destFile = path.join(destPath, file);

      try {
        if (fs.statSync(sourceFile).isFile()) {
          fs.copyFileSync(sourceFile, destFile);
          copied.push(file);
        }
      } catch (error) {
        skipped.push({ file, reason: error.message });
      }
    }

    return {
      message: copied.length > 0 ? 'Imágenes copiadas exitosamente' : 'No se copiaron imágenes',
      copied,
      count: copied.length,
      ...(skipped.length > 0 && { skipped }),
    };
  }
}
