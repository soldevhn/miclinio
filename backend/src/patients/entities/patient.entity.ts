import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Consulta } from '../../consultas/entities/consulta.entity';
import { Consultorio } from '../../consultorios/entities/consultorio.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  apellido: string;

  @Column({ unique: true })
  identificacion: string;

  @Column({ type: 'int' })
  edad: number;

  @Column({ nullable: true })
  telefono: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  direccion: string;

  @Column({ type: 'varchar', nullable: true })
  sexo: string;

  @Column({ type: 'date', nullable: true })
  fechaNacimiento: Date;

  @Column({ nullable: true })
  fotoUrl: string; // URL de la foto del paciente

  // Información médica permanente
  @Column({ type: 'text', nullable: true })
  apd: string; // Antecedentes Patológicos

  @Column({ type: 'text', nullable: true })
  alergias: string; // Alergias

  @ManyToOne(() => Consultorio, consultorio => consultorio.patients, { eager: true })
  @JoinColumn({ name: 'consultorioId' })
  consultorio: Consultorio;

  @Column({ nullable: true })
  consultorioId: string;

  @OneToMany(() => Consulta, consulta => consulta.patient)
  consultas: Consulta[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
