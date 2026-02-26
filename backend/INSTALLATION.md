# Guía de Instalación y Uso

## 🚀 Instalación

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar en modo desarrollo

```bash
npm run start:dev
```

La aplicación se iniciará en: `http://localhost:3000`

## 📚 Documentación API (Swagger)

Una vez iniciada la aplicación, accede a:
```
http://localhost:3000/api/docs
```

## 🔐 Credenciales Iniciales

Al iniciar la aplicación por primera vez, se crea automáticamente un usuario administrador:

- **Email:** `admin@hospital.com`
- **Password:** `Admin123!`

## 📋 Flujo de Uso

### 1. Login como Administrador

```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "Admin123!"
}
```

Respuesta:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "admin@hospital.com",
    "role": "admin"
  }
}
```

### 2. Crear un Consultorio (Admin)

```http
POST /consultorios
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombre": "Consultorio Principal",
  "direccion": "Av. Principal #123",
  "telefono": "+1234567890",
  "descripcion": "Consultorio de atención general"
}
```

### 3. Crear un Médico (Admin)

```http
POST /doctors
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombre": "Juan",
  "apellido": "Pérez",
  "cedula": "12345678",
  "especialidad": "Cardiología",
  "telefono": "+9876543210",
  "email": "juan.perez@hospital.com",
  "password": "Doctor123!",
  "consultorioId": "uuid-del-consultorio"
}
```

### 4. Login como Doctor

```http
POST /auth/login
Content-Type: application/json

{
  "email": "juan.perez@hospital.com",
  "password": "Doctor123!"
}
```

### 5. Crear un Paciente (Doctor)

```http
POST /patients
Authorization: Bearer <token-doctor>
Content-Type: application/json

{
  "nombre": "María",
  "apellido": "González",
  "identificacion": "87654321",
  "edad": 35,
  "telefono": "+1122334455",
  "apd": "Hipertensión, Diabetes tipo 2",
  "alergias": "Penicilina"
}
```

### 6. Crear una Consulta Médica (Doctor)

```http
POST /consultas
Authorization: Bearer <token-doctor>
Content-Type: application/json

{
  "patientId": "uuid-del-paciente",
  "fechaConsulta": "2026-01-21",
  "hea": "Paciente refiere dolor de cabeza desde hace 3 días, de intensidad moderada, que empeora con la luz y ruido.",
  "examenFisico": "Presión arterial: 120/80 mmHg, Temperatura: 36.5°C, FC: 72 lpm, FR: 16 rpm. Buen estado general, alerta y orientado. No rigidez de nuca.",
  "diagnostico": "Cefalea tensional",
  "tratamiento": "1. Ibuprofeno 400mg VO cada 8 horas por 5 días\n2. Relajantes musculares\n3. Reposo relativo\n4. Evitar pantallas prolongadas",
  "observaciones": "Control en 7 días si no hay mejoría",
  "temperatura": 36.5,
  "presionSistolica": 120,
  "presionDiastolica": 80,
  "frecuenciaCardiaca": 72,
  "frecuenciaRespiratoria": 16,
  "peso": 70.5,
  "talla": 1.75
}
```

### 7. Ver Historial de Consultas de un Paciente (Doctor)

```http
GET /consultas/patient/{patientId}
Authorization: Bearer <token-doctor>
```

### 8. Ver Mis Consultas como Doctor

```http
GET /consultas/my-consultas
Authorization: Bearer <token-doctor>
```

## 📤 Subir Archivos Multimedia

### Subir un archivo

```http
POST /uploads/file
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [archivo]
```

### Subir múltiples archivos

```http
POST /uploads/files
Authorization: Bearer <token>
Content-Type: multipart/form-data

files: [archivo1, archivo2, ...]
```

## 🔑 Endpoints Principales

### Autenticación
- `POST /auth/login` - Login

### Usuarios (Solo Admin)
- `GET /users` - Listar usuarios
- `POST /users` - Crear usuario
- `GET /users/:id` - Obtener usuario
- `PATCH /users/:id/deactivate` - Desactivar usuario
- `PATCH /users/:id/activate` - Activar usuario

### Médicos
- `GET /doctors` - Listar médicos (Admin)
- `POST /doctors` - Crear médico (Admin)
- `GET /doctors/me` - Mi perfil de doctor (Doctor)
- `GET /doctors/:id` - Obtener médico
- `PATCH /doctors/:id` - Actualizar médico (Admin)
- `DELETE /doctors/:id` - Eliminar médico (Admin)
- `GET /doctors/consultorio/:consultorioId` - Médicos por consultorio (Admin)

### Consultorios
- `GET /consultorios` - Listar consultorios
- `POST /consultorios` - Crear consultorio (Admin)
- `GET /consultorios/active` - Listar consultorios activos
- `GET /consultorios/:id` - Obtener consultorio
- `PATCH /consultorios/:id` - Actualizar consultorio (Admin)
- `DELETE /consultorios/:id` - Eliminar consultorio (Admin)

### Pacientes
- `GET /patients` - Listar pacientes
- `POST /patients` - Crear paciente
- `GET /patients/search?q=termino` - Buscar pacientes
- `GET /patients/identificacion/:identificacion` - Buscar por identificación
- `GET /patients/:id` - Obtener paciente
- `PATCH /patients/:id` - Actualizar paciente
- `DELETE /patients/:id` - Eliminar paciente (Admin)

### Consultas Médicas
- `GET /consultas` - Listar todas las consultas (Admin)
- `POST /consultas` - Crear consulta (Doctor)
- `GET /consultas/my-consultas` - Mis consultas (Doctor)
- `GET /consultas/patient/:patientId` - Historial del paciente
- `GET /consultas/doctor/:doctorId` - Consultas por doctor (Admin)
- `GET /consultas/:id` - Obtener consulta
- `PATCH /consultas/:id` - Actualizar consulta (Solo el doctor propietario)
- `DELETE /consultas/:id` - Eliminar consulta (Solo el doctor propietario)

### Uploads
- `POST /uploads/file` - Subir archivo
- `POST /uploads/files` - Subir múltiples archivos
- `GET /uploads/:filename` - Obtener archivo

## 📊 Campos de la Consulta Médica

### Campos Obligatorios (Siempre Visibles)
- **APD** (Antecedentes Patológicos): Enfermedades previas del paciente
- **Alergias**: Alergias conocidas (medicamentos, alimentos, etc.)
- **Nombre**: Nombre completo del paciente
- **Edad**: Edad del paciente
- **ID**: Identificación del paciente
- **Teléfono**: Número de contacto

### Campos de la Consulta
- **HEA** (Historia de Enfermedad Actual): Descripción detallada de la enfermedad actual
- **Examen Físico**: Hallazgos del examen físico realizado
- **Dx** (Diagnóstico): La enfermedad o condición identificada
- **Tx** (Tratamiento): Plan de tratamiento prescrito

### Signos Vitales (Opcionales)
- Temperatura (°C)
- Presión Arterial (Sistólica/Diastólica)
- Frecuencia Cardíaca (latidos por minuto)
- Frecuencia Respiratoria (respiraciones por minuto)
- Peso (kg)
- Talla (metros)

## 🛡️ Roles y Permisos

### Administrador (admin)
- ✅ Crear, editar y eliminar usuarios
- ✅ Crear, editar y eliminar médicos
- ✅ Crear, editar y eliminar consultorios
- ✅ Asignar médicos a consultorios
- ✅ Ver todas las consultas
- ✅ Ver todos los pacientes
- ✅ Eliminar pacientes

### Doctor (doctor)
- ✅ Ver su perfil
- ✅ Crear y editar pacientes
- ✅ Crear consultas médicas
- ✅ Ver sus propias consultas
- ✅ Editar sus propias consultas
- ✅ Ver historial de pacientes
- ✅ Subir archivos multimedia
- ❌ No puede crear otros médicos
- ❌ No puede crear consultorios

## 🗄️ Base de Datos

El sistema usa SQLite3, que crea automáticamente un archivo `database.sqlite` en la raíz del proyecto al iniciar.

### Ver la base de datos

Puedes usar herramientas como:
- [DB Browser for SQLite](https://sqlitebrowser.org/)
- [SQLite Viewer (VS Code Extension)](https://marketplace.visualstudio.com/items?itemName=alexcvzz.vscode-sqlite)

## 🔧 Scripts NPM

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod

# Tests
npm run test
npm run test:watch
npm run test:cov

# Linting
npm run lint
npm run format
```

## 📝 Notas Importantes

1. **Seguridad**: En producción, cambiar el `JWT_SECRET` en el archivo `.env`
2. **Base de datos**: El sistema usa `synchronize: true` para desarrollo. En producción, usar migraciones.
3. **CORS**: Está habilitado por defecto. Configurar según necesidades en `main.ts`
4. **Archivos**: Los archivos se guardan en la carpeta `./uploads`. Configurar límites en `.env`
5. **Validación**: Todas las rutas tienen validación automática con `class-validator`

## 🐛 Solución de Problemas

### Error: Puerto 3000 en uso
```bash
# Cambiar el puerto en .env
PORT=3001
```

### Error al instalar SQLite3 en Windows
```bash
npm install --global --production windows-build-tools
npm install sqlite3 --build-from-source
```

### Error de permisos en carpeta uploads
```bash
mkdir uploads
chmod 755 uploads
```
