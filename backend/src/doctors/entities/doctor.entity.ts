import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Consultorio } from '../../consultorios/entities/consultorio.entity';
import { Consulta } from '../../consultas/entities/consulta.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column()
  apellido: string;

  @Column({ unique: true })
  cedula: string;

  @Column()
  especialidad: string;

  @Column({ nullable: true })
  telefono: string;

  @Column({ nullable: true })
  direccion: string;

  @Column({ nullable: true })
  fotoUrl: string; // URL de la foto del doctor

  @ManyToOne(() => User, user => user.doctorProfile, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Consultorio, consultorio => consultorio.doctors, { nullable: true })
  @JoinColumn({ name: 'consultorioId' })
  consultorio: Consultorio;

  @Column({ nullable: true })
  consultorioId: string;

  @OneToMany(() => Consulta, consulta => consulta.doctor)
  consultas: Consulta[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
