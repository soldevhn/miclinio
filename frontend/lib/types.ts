// Tipos para el sistema de gestión médica

export type UserRole = 'admin' | 'doctor';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface Doctor {
  id: string;
  nombre: string;
  apellido: string;
  cedula: string;
  especialidad: string;
  telefono: string;
  direccion: string;
  fotoUrl?: string;
  userId: string;
  consultorioId?: string;
  consultorio?: Consultorio;
  user?: {
    id: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Consultorio {
  id: string;
  nombre: string;
  direccion: string;
  telefono: string;
  descripcion: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  doctors?: Doctor[];
}

export interface Patient {
  id: string;
  nombre: string;
  apellido?: string;
  identificacion: string;
  edad: number;
  telefono?: string;
  email?: string;
  direccion?: string;
  sexo?: string;
  fechaNacimiento?: string;
  fotoUrl?: string;
  apd?: string; // Antecedentes Patológicos
  alergias?: string;
  consultorioId?: string;
  consultorio?: Consultorio;
  createdAt: string;
  updatedAt: string;
}

export interface Consulta {
  id: string;
  patientId: string;
  doctorId: string;
  fechaConsulta: string;
  hea: string; // Historia de Enfermedad Actual
  examenFisico: string;
  diagnostico: string;
  tratamiento: string;
  observaciones?: string;
  temperatura?: number;
  presionSistolica?: number;
  presionDiastolica?: number;
  frecuenciaCardiaca?: number;
  frecuenciaRespiratoria?: number;
  peso?: number;
  talla?: number;
  archivosAdjuntos?: string[];
  examenes?: string[];
  patient?: Patient;
  doctor?: Doctor;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientDto {
  nombre: string;
  apellido?: string;
  identificacion: string;
  edad: number;
  telefono?: string;
  email?: string;
  direccion?: string;
  sexo?: string;
  fechaNacimiento?: string;
  fotoUrl?: string;
  apd?: string;
  alergias?: string;
  consultorioId?: string;
}

export interface CreateConsultaDto {
  patientId: string;
  fechaConsulta: string;
  hea: string;
  examenFisico: string;
  diagnostico: string;
  tratamiento: string;
  observaciones?: string;
  temperatura?: number;
  presionSistolica?: number;
  presionDiastolica?: number;
  frecuenciaCardiaca?: number;
  frecuenciaRespiratoria?: number;
  peso?: number;
  talla?: number;
  examenes?: string[];
}

export interface CreateDoctorDto {
  nombre: string;
  apellido: string;
  cedula: string;
  especialidad: string;
  telefono: string;
  direccion: string;
  fotoUrl?: string;
  email: string;
  password: string;
  consultorioId?: string;
}

export interface CreateConsultorioDto {
  nombre: string;
  direccion: string;
  telefono: string;
  descripcion: string;
  isActive?: boolean;
}
