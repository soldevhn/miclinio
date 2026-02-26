import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

@Entity('consultas')
export class Consulta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient, patient => patient.consultas, { eager: true })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @ManyToOne(() => Doctor, doctor => doctor.consultas, { eager: true })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column()
  doctorId: string;

  // Datos de la consulta
  @Column({ type: 'date' })
  fechaConsulta: Date;

  @Column({ type: 'text' })
  hea: string; // Historia de Enfermedad Actual

  @Column({ type: 'text' })
  examenFisico: string; // Examen Físico

  @Column({ type: 'text' })
  diagnostico: string; // Dx

  @Column({ type: 'text' })
  tratamiento: string; // Tx

  // Campos opcionales adicionales
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  temperatura: number;

  @Column({ type: 'int', nullable: true })
  presionSistolica: number;

  @Column({ type: 'int', nullable: true })
  presionDiastolica: number;

  @Column({ type: 'int', nullable: true })
  frecuenciaCardiaca: number;

  @Column({ type: 'int', nullable: true })
  frecuenciaRespiratoria: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  peso: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  talla: number;

  // Archivos multimedia
  @Column({ type: 'simple-array', nullable: true })
  archivosAdjuntos: string[];

  // Archivos de exámenes médicos (PDFs, imágenes, etc.)
  @Column({ type: 'simple-array', nullable: true })
  examenes: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
