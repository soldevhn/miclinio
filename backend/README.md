# Sistema de Gestión de Consultas Médicas - Backend

Sistema backend desarrollado con NestJS para la gestión de consultas médicas, con roles de administrador y doctor.

## Características

- 🔐 Autenticación con JWT
- 👥 Sistema de roles (Admin y Doctor)
- 🏥 Gestión de consultorios y médicos
- 📋 Registro de consultas médicas completas
- 📚 Historial de consultas anteriores
- 📄 Documentación automática con Swagger
- 💾 Base de datos SQLite con TypeORM

## Tecnologías

- NestJS
- TypeORM
- SQLite3
- Swagger/OpenAPI
- JWT Authentication
- bcrypt

## Instalación

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## Documentación API

Una vez iniciada la aplicación, accede a la documentación Swagger en:
```
http://localhost:3000/api/docs
```

## Estructura del Proyecto

```
src/
├── auth/               # Módulo de autenticación
├── users/              # Gestión de usuarios
├── doctors/            # Gestión de médicos
├── consultorios/       # Gestión de consultorios
├── patients/           # Gestión de pacientes
├── consultas/          # Gestión de consultas médicas
├── uploads/            # Manejo de archivos multimedia
└── common/             # Utilidades compartidas
```

## Roles y Permisos

### Administrador
- Crear, editar y eliminar médicos
- Crear y administrar consultorios
- Asignar médicos a consultorios

### Doctor
- Crear consultas médicas
- Ver historial de consultas
- Actualizar información de pacientes

## Campos de la Consulta Médica

- **APD**: Antecedentes Patológicos (enfermedades previas)
- **Alergias**: Alergias conocidas del paciente
- **HEA**: Historia de Enfermedad Actual
- **Examen Físico**: Hallazgos del examen físico
- **Dx**: Diagnóstico
- **Tx**: Tratamiento prescrito

## Variables de Entorno

Crear archivo `.env` con:

```env
# Database
DATABASE_PATH=./database.sqlite

# JWT
JWT_SECRET=tu_secreto_super_seguro_aqui
JWT_EXPIRATION=24h

# Server
PORT=3000

# Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

## Endpoints Principales

### Autenticación
- `POST /auth/login` - Login de usuarios
- `POST /auth/register` - Registro (solo admin puede crear usuarios)

### Administración
- `GET /doctors` - Listar médicos
- `POST /doctors` - Crear médico
- `GET /consultorios` - Listar consultorios
- `POST /consultorios` - Crear consultorio

### Consultas Médicas
- `POST /consultas` - Crear consulta
- `GET /consultas/patient/:patientId` - Historial del paciente
- `GET /consultas/:id` - Detalle de consulta

## Licencia

MIT
