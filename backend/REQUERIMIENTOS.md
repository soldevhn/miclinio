# 📋 Documento de Requerimientos del Sistema

## Sistema de Gestión de Consultas Médicas

---

## 📌 Resumen Ejecutivo

Sistema web para la gestión de consultas médicas que permite a los doctores registrar consultas de pacientes y a los administradores gestionar médicos y consultorios.

---

## 👥 Usuarios del Sistema

### 1. Administrador
- Rol: Gestión completa del sistema
- Usuario inicial: `admin@hospital.com` / `Admin123!`
- Permisos completos sobre médicos, consultorios y usuarios

### 2. Doctor
- Rol: Gestión de consultas médicas
- Creado por el administrador
- Acceso a consultas y gestión de pacientes

---

## 🎯 Requerimientos Funcionales

### RF-01: Sistema de Autenticación

**Descripción:** El sistema debe contar con un sistema de login seguro para dos tipos de usuarios.

**Requerimientos:**
- ✅ Login para médicos
- ✅ Login para usuario administrador
- ✅ Autenticación mediante JWT (JSON Web Tokens)
- ✅ Token con expiración de 24 horas
- ✅ Contraseñas encriptadas con bcrypt
- ✅ Validación de credenciales

**Implementación:**
- Módulo: `src/auth/`
- Endpoint: `POST /auth/login`
- Estrategia: JWT con Passport
- Guards: `JwtAuthGuard`, `RolesGuard`

**Ejemplo de uso:**
```json
POST /auth/login
{
  "email": "doctor@hospital.com",
  "password": "Password123!"
}

Respuesta:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "doctor@hospital.com",
    "role": "doctor"
  }
}
```

---

### RF-02: Gestión de Médicos (Admin)

**Descripción:** El administrador puede crear, editar, listar y eliminar médicos del sistema.

**Requerimientos:**
- ✅ Crear cuentas de médicos con credenciales de acceso
- ✅ Asignar médicos a consultorios
- ✅ Listar todos los médicos
- ✅ Editar información de médicos
- ✅ Desactivar/activar médicos
- ✅ Ver médicos por consultorio

**Datos del médico:**
- Nombre y apellido
- Cédula profesional (única)
- Especialidad
- Teléfono y dirección
- Email (usado para login)
- Contraseña
- Consultorio asignado

**Implementación:**
- Módulo: `src/doctors/`
- Endpoints principales:
  - `POST /doctors` - Crear médico (Admin)
  - `GET /doctors` - Listar médicos (Admin)
  - `GET /doctors/:id` - Obtener médico
  - `PATCH /doctors/:id` - Actualizar médico (Admin)
  - `DELETE /doctors/:id` - Eliminar médico (Admin)
  - `GET /doctors/consultorio/:id` - Médicos por consultorio

---

### RF-03: Gestión de Consultorios (Admin)

**Descripción:** El administrador puede crear y administrar consultorios que pueden tener varios médicos asignados.

**Requerimientos:**
- ✅ Crear consultorios
- ✅ Editar información de consultorios
- ✅ Asignar múltiples médicos a un consultorio
- ✅ Activar/desactivar consultorios
- ✅ Ver médicos asignados a cada consultorio

**Datos del consultorio:**
- Nombre
- Dirección
- Teléfono
- Descripción
- Estado (activo/inactivo)
- Lista de médicos asignados

**Implementación:**
- Módulo: `src/consultorios/`
- Endpoints principales:
  - `POST /consultorios` - Crear consultorio (Admin)
  - `GET /consultorios` - Listar consultorios
  - `GET /consultorios/active` - Consultorios activos
  - `GET /consultorios/:id` - Detalle con médicos
  - `PATCH /consultorios/:id` - Actualizar (Admin)
  - `DELETE /consultorios/:id` - Eliminar (Admin)

**Relación:**
- Un consultorio puede tener **múltiples médicos**
- Un médico puede pertenecer a **un consultorio**

---

### RF-04: Formulario de Consulta Médica (Doctor)

**Descripción:** El doctor tiene acceso a un formulario completo para ingresar los datos de una consulta médica.

#### 🔴 Campos Siempre Visibles (En la parte superior)

**APD* y Alergias** - Mostrados en rojo y siempre visibles
- **APD (Antecedentes Patológicos):** Enfermedades previas del paciente
- **Alergias:** Alergias conocidas del paciente
- Estos campos se obtienen del registro del paciente

#### 📝 Información del Paciente

**Campos obligatorios:**
- ✅ Nombre
- ✅ Edad
- ✅ ID (Identificación)
- ✅ Teléfono

**Campos opcionales:**
- Apellido
- Email
- Dirección
- Sexo
- Fecha de nacimiento

#### 🏥 Datos de la Consulta

**Campos obligatorios marcados con *:**

1. **HEA* (Historia de Enfermedad Actual)**
   - Campo de texto largo
   - Descripción detallada del motivo de consulta
   - Síntomas actuales del paciente

2. **Examen Físico**
   - Campo de texto largo
   - Hallazgos del examen físico
   - Signos vitales y observaciones

3. **Dx* (Diagnóstico)**
   - Diagnóstico médico
   - Identificación de la enfermedad

4. **Tx* (Tratamiento)**
   - Campo de texto largo
   - Plan de tratamiento completo
   - Medicamentos, dosis y recomendaciones

#### 📊 Signos Vitales (Opcionales)

- Temperatura (°C)
- Presión Arterial (Sistólica/Diastólica)
- Frecuencia Cardíaca (lpm)
- Frecuencia Respiratoria (rpm)
- Peso (kg)
- Talla (metros)

#### 📎 Archivos Adjuntos

- Subida de imágenes y documentos
- Almacenados en el servidor
- Formatos permitidos: JPG, PNG, PDF, DOC

**Implementación:**
- Módulo: `src/consultas/`
- Endpoints principales:
  - `POST /consultas` - Crear consulta (Doctor)
  - `GET /consultas/:id` - Ver consulta
  - `PATCH /consultas/:id` - Editar consulta (Solo propietario)
  - `GET /consultas/my-consultas` - Mis consultas
  - `GET /consultas/patient/:patientId` - Historial del paciente

---

### RF-05: Consultas Anteriores

**Descripción:** Al final del formulario, se muestra un apartado con las consultas anteriores del paciente.

**Requerimientos:**
- ✅ Listar historial de consultas por paciente
- ✅ Ordenadas por fecha (más reciente primero)
- ✅ Mostrar información completa de cada consulta anterior
- ✅ Ver el médico que atendió cada consulta
- ✅ Acceso rápido desde el formulario de nueva consulta

**Información mostrada:**
- Fecha de la consulta
- Médico que atendió
- Diagnóstico (Dx)
- Tratamiento (Tx)
- HEA resumido
- Signos vitales registrados

**Implementación:**
- Endpoint: `GET /consultas/patient/:patientId`
- Filtros: Ordenamiento descendente por fecha
- Relaciones: Incluye información del doctor

---

### RF-06: Gestión de Pacientes

**Descripción:** Sistema completo de gestión de pacientes con sus datos médicos permanentes.

**Requerimientos:**
- ✅ Crear nuevos pacientes
- ✅ Buscar pacientes por nombre o identificación
- ✅ Editar información de pacientes
- ✅ Almacenar APD y Alergias permanentemente
- ✅ Validar identificación única

**Datos almacenados:**
- Información personal (nombre, edad, contacto)
- **APD** (se muestra en todas las consultas)
- **Alergias** (se muestra en todas las consultas)
- Historial de consultas asociadas

**Implementación:**
- Módulo: `src/patients/`
- Endpoints principales:
  - `POST /patients` - Crear paciente
  - `GET /patients` - Listar pacientes
  - `GET /patients/search?q=termino` - Buscar
  - `GET /patients/:id` - Ver paciente con historial
  - `PATCH /patients/:id` - Actualizar
  - `DELETE /patients/:id` - Eliminar (Admin)

---

## 🛠️ Requerimientos Técnicos

### RT-01: Stack Tecnológico

**Framework Backend:**
- ✅ **NestJS** - Framework principal
  - Versión: 10.3.0
  - Arquitectura modular
  - Inyección de dependencias
  - Decoradores y metadatos

**ORM y Base de Datos:**
- ✅ **TypeORM** - Object-Relational Mapping
  - Versión: 0.3.19
  - Entidades con decoradores
  - Relaciones entre tablas
  - Migraciones automáticas (desarrollo)

- ✅ **SQLite3** - Base de datos
  - Versión: 5.1.7
  - Archivo local: `database.sqlite`
  - Sin necesidad de servidor de BD
  - Ideal para desarrollo y demos

**Documentación API:**
- ✅ **Swagger/OpenAPI**
  - Versión: @nestjs/swagger 7.2.0
  - Documentación automática
  - Interfaz interactiva en `/api/docs`
  - Prueba de endpoints desde el navegador

**Autenticación:**
- ✅ **JWT (JSON Web Tokens)**
  - Librería: @nestjs/jwt 10.2.0
  - Estrategia: Passport-JWT
  - Tokens con expiración
  - Encriptación de contraseñas con bcrypt

**Archivos Multimedia:**
- ✅ Subida de archivos al servidor
  - Multer para manejo de archivos
  - Almacenamiento en carpeta local `./uploads`
  - Validación de tipos de archivo
  - Límite de tamaño: 5MB por archivo

---

### RT-02: Arquitectura del Sistema

**Estructura de Módulos:**

```
src/
├── auth/                    # Autenticación JWT
│   ├── strategies/          # Estrategias Passport
│   ├── guards/              # Guards de autorización
│   └── decorators/          # Decoradores personalizados
│
├── users/                   # Usuarios del sistema
│   ├── entities/            # Entidad User
│   ├── dto/                 # Data Transfer Objects
│   └── users.service.ts     # Lógica de negocio
│
├── doctors/                 # Gestión de médicos
│   ├── entities/            # Entidad Doctor
│   └── doctors.service.ts   # Servicios de médicos
│
├── consultorios/            # Gestión de consultorios
│   ├── entities/            # Entidad Consultorio
│   └── consultorios.service.ts
│
├── patients/                # Gestión de pacientes
│   ├── entities/            # Entidad Patient (APD, Alergias)
│   └── patients.service.ts
│
├── consultas/               # Consultas médicas
│   ├── entities/            # Entidad Consulta (HEA, Dx, Tx)
│   └── consultas.service.ts
│
├── uploads/                 # Subida de archivos
│   └── uploads.controller.ts
│
├── app.module.ts           # Módulo principal
└── main.ts                 # Punto de entrada
```

**Relaciones entre Entidades:**

```
User (1) ←→ (1) Doctor
    ↓
Doctor (N) ←→ (1) Consultorio
    ↓
Doctor (1) ←→ (N) Consulta
    ↓
Patient (1) ←→ (N) Consulta
```

---

### RT-03: Seguridad

**Implementaciones de Seguridad:**

- ✅ **Encriptación de contraseñas** con bcrypt (10 rounds)
- ✅ **JWT Tokens** con secret key seguro
- ✅ **Validación de datos** con class-validator
- ✅ **Guards de autorización** por roles
- ✅ **CORS habilitado** para frontend
- ✅ **Sanitización de inputs** automática
- ✅ **Validación de tipos de archivo** en uploads

**Roles y Permisos:**

| Funcionalidad | Admin | Doctor |
|---------------|-------|--------|
| Login | ✅ | ✅ |
| Crear usuarios | ✅ | ❌ |
| Crear médicos | ✅ | ❌ |
| Ver médicos | ✅ | ✅ (solo perfil propio) |
| Crear consultorios | ✅ | ❌ |
| Ver consultorios | ✅ | ✅ |
| Crear pacientes | ✅ | ✅ |
| Ver pacientes | ✅ | ✅ |
| Crear consultas | ❌ | ✅ |
| Ver todas las consultas | ✅ | ❌ |
| Ver propias consultas | N/A | ✅ |
| Editar consultas | ❌ | ✅ (solo propias) |
| Subir archivos | ✅ | ✅ |

---

### RT-04: Variables de Entorno

**Archivo `.env` configurado:**

```env
# Database
DATABASE_PATH=./database.sqlite

# JWT
JWT_SECRET=mi_secreto_super_seguro_para_jwt_2026
JWT_EXPIRATION=24h

# Server
PORT=3000
NODE_ENV=development

# Upload
MAX_FILE_SIZE=5242880  # 5MB
UPLOAD_PATH=./uploads
```

---

### RT-05: Validaciones

**Validaciones implementadas:**

**Pacientes:**
- ✅ Identificación única (no duplicados)
- ✅ Edad entre 0-150 años
- ✅ Email válido (opcional)
- ✅ Teléfono formato válido

**Médicos:**
- ✅ Cédula única (no duplicados)
- ✅ Email único para login
- ✅ Contraseña mínimo 6 caracteres

**Consultas:**
- ✅ Campos obligatorios: HEA, Examen Físico, Dx, Tx
- ✅ Paciente debe existir
- ✅ Fecha de consulta válida
- ✅ Signos vitales en rangos normales
- ✅ Solo el doctor propietario puede editar

**Uploads:**
- ✅ Tipos de archivo permitidos (imágenes, PDF, DOC)
- ✅ Tamaño máximo 5MB
- ✅ Nombres únicos con timestamp

---

## 📊 Modelo de Datos

### Entidad: User
```typescript
{
  id: UUID
  email: string (único)
  password: string (encriptado)
  role: 'admin' | 'doctor'
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

### Entidad: Doctor
```typescript
{
  id: UUID
  nombre: string
  apellido: string
  cedula: string (único)
  especialidad: string
  telefono: string
  direccion: string
  userId: UUID (relación con User)
  consultorioId: UUID (relación con Consultorio)
  createdAt: Date
  updatedAt: Date
}
```

### Entidad: Consultorio
```typescript
{
  id: UUID
  nombre: string
  direccion: string
  telefono: string
  descripcion: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

### Entidad: Patient
```typescript
{
  id: UUID
  nombre: string
  apellido: string
  identificacion: string (único)
  edad: number
  telefono: string
  email: string
  direccion: string
  sexo: string
  fechaNacimiento: Date
  apd: string (Antecedentes Patológicos) 🔴
  alergias: string (Alergias) 🔴
  createdAt: Date
  updatedAt: Date
}
```

### Entidad: Consulta
```typescript
{
  id: UUID
  patientId: UUID
  doctorId: UUID
  fechaConsulta: Date
  hea: string (Historia de Enfermedad Actual) *
  examenFisico: string *
  diagnostico: string (Dx) *
  tratamiento: string (Tx) *
  observaciones: string
  temperatura: number
  presionSistolica: number
  presionDiastolica: number
  frecuenciaCardiaca: number
  frecuenciaRespiratoria: number
  peso: number
  talla: number
  archivosAdjuntos: string[]
  createdAt: Date
  updatedAt: Date
}
```

---

## 🚀 Endpoints del API

### Autenticación
- `POST /auth/login` - Login de usuarios

### Usuarios (Admin only)
- `GET /users` - Listar usuarios
- `POST /users` - Crear usuario
- `GET /users/:id` - Obtener usuario
- `PATCH /users/:id/deactivate` - Desactivar
- `PATCH /users/:id/activate` - Activar

### Médicos
- `GET /doctors` - Listar (Admin)
- `POST /doctors` - Crear (Admin)
- `GET /doctors/me` - Mi perfil (Doctor)
- `GET /doctors/:id` - Obtener médico
- `PATCH /doctors/:id` - Actualizar (Admin)
- `DELETE /doctors/:id` - Eliminar (Admin)

### Consultorios
- `GET /consultorios` - Listar
- `POST /consultorios` - Crear (Admin)
- `GET /consultorios/:id` - Obtener
- `PATCH /consultorios/:id` - Actualizar (Admin)
- `DELETE /consultorios/:id` - Eliminar (Admin)

### Pacientes
- `GET /patients` - Listar
- `POST /patients` - Crear
- `GET /patients/search?q=` - Buscar
- `GET /patients/:id` - Obtener con historial
- `PATCH /patients/:id` - Actualizar
- `DELETE /patients/:id` - Eliminar (Admin)

### Consultas Médicas
- `POST /consultas` - Crear (Doctor)
- `GET /consultas/my-consultas` - Mis consultas
- `GET /consultas/patient/:id` - Historial del paciente
- `GET /consultas/:id` - Ver consulta
- `PATCH /consultas/:id` - Actualizar (Propietario)
- `DELETE /consultas/:id` - Eliminar (Propietario)

### Uploads
- `POST /uploads/file` - Subir archivo
- `POST /uploads/files` - Subir múltiples
- `GET /uploads/:filename` - Obtener archivo

---

## ✅ Estado de Implementación

### Completado al 100%

- ✅ Sistema de autenticación JWT
- ✅ Login para admin y doctores
- ✅ Gestión completa de médicos por admin
- ✅ Gestión completa de consultorios
- ✅ Asignación de múltiples médicos a consultorios
- ✅ Formulario completo de consulta médica
- ✅ APD y Alergias en registro de paciente
- ✅ HEA, Examen Físico, Dx, Tx en consultas
- ✅ Consultas anteriores (historial del paciente)
- ✅ Subida de archivos multimedia al servidor
- ✅ Documentación completa con Swagger
- ✅ Base de datos SQLite3 con TypeORM
- ✅ Validaciones completas
- ✅ Sistema de roles y permisos
- ✅ Usuario administrador por defecto
- ✅ Búsqueda de pacientes
- ✅ Signos vitales opcionales

---

## 📖 Documentación Adicional

### Archivos de documentación creados:

1. **README.md** - Documentación general del proyecto
2. **INSTALLATION.md** - Guía de instalación y uso con ejemplos
3. **TERMINOS-MEDICOS.md** - Glosario de términos médicos
4. **REQUERIMIENTOS.md** - Este documento

### Swagger Documentation:
- URL: `http://localhost:3000/api/docs`
- Incluye todos los endpoints
- Permite pruebas en vivo
- Esquemas de datos completos

---

## 🎯 Casos de Uso Principales

### CU-01: Crear cuenta de médico
1. Admin hace login
2. Admin crea consultorio
3. Admin crea médico y lo asigna al consultorio
4. Médico recibe credenciales

### CU-02: Registrar consulta médica
1. Doctor hace login
2. Doctor busca o crea paciente
3. Sistema muestra APD y Alergias en rojo
4. Doctor completa formulario (HEA, Examen, Dx, Tx)
5. Doctor registra signos vitales (opcional)
6. Doctor sube archivos (opcional)
7. Sistema guarda consulta
8. Sistema muestra historial de consultas anteriores

### CU-03: Ver historial de paciente
1. Doctor hace login
2. Doctor busca paciente
3. Sistema muestra todas las consultas anteriores ordenadas por fecha
4. Doctor puede ver detalles de cada consulta anterior

---

## 🔧 Comandos de Desarrollo

```bash
# Instalación
npm install

# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod

# Tests
npm run test
npm run test:watch

# Linting
npm run lint
npm run format
```

---

## 📝 Notas Importantes

1. **Datos de prueba:** El sistema crea automáticamente un usuario admin al iniciar
2. **Base de datos:** Se genera automáticamente en `database.sqlite`
3. **Seguridad:** Cambiar JWT_SECRET en producción
4. **Archivos:** Se almacenan en carpeta `uploads/`
5. **CORS:** Habilitado para desarrollo, configurar en producción

---

**Fecha de creación:** 21 de enero de 2026  
**Versión:** 1.0.0  
**Estado:** Implementación completa ✅
