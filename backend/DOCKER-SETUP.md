# 🐳 Guía de Docker para Desarrolladores Frontend

Esta guía te ayudará a levantar el backend en un contenedor Docker para desarrollar el frontend sin necesidad de instalar Node.js ni configurar nada en tu máquina local.

## 📋 Requisitos Previos

Solo necesitas tener instalado:
- **Docker Desktop** (Windows/Mac) o **Docker Engine** (Linux)
- [Descargar Docker Desktop](https://www.docker.com/products/docker-desktop/)

## 🚀 Inicio Rápido

### 1. Levantar el Backend

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
docker-compose up
```

O en segundo plano (detached):

```bash
docker-compose up -d
```

**¡Eso es todo!** El backend estará disponible en:
- **API:** `http://localhost:3000`
- **Swagger Docs:** `http://localhost:3000/api/docs`

### 2. Ver Logs

Si levantaste en modo detached, puedes ver los logs con:

```bash
docker-compose logs -f
```

### 3. Detener el Backend

```bash
docker-compose down
```

---

## 🔧 Comandos Útiles

### Ver estado de contenedores
```bash
docker-compose ps
```

### Reiniciar el backend
```bash
docker-compose restart
```

### Detener y eliminar todo (incluyendo volúmenes)
```bash
docker-compose down -v
```

### Reconstruir la imagen (si cambias dependencias)
```bash
docker-compose up --build
```

### Ejecutar comandos dentro del contenedor
```bash
# Acceder a la terminal del contenedor
docker-compose exec backend sh

# Ejemplo: ver logs de npm
docker-compose exec backend npm run start:dev
```

---

## 📂 Persistencia de Datos

Los siguientes datos se mantienen entre reinicios:

- ✅ **Base de datos SQLite** → `./database.sqlite`
- ✅ **Archivos subidos** → `./uploads/`
- ✅ **Hot-reload** → Cambios en `./src/` se detectan automáticamente

---

## 🔐 Usuario Admin por Defecto

Al iniciar por primera vez, se crea automáticamente:

- **Email:** `admin@hospital.com`
- **Password:** `Admin123!`

Úsalo para hacer login desde tu frontend en desarrollo.

---

## 🌐 Endpoints Disponibles

Una vez levantado el contenedor, puedes consumir estos endpoints desde tu frontend:

### Autenticación
```
POST http://localhost:3000/auth/login
```

### Médicos
```
GET    http://localhost:3000/doctors
POST   http://localhost:3000/doctors
GET    http://localhost:3000/doctors/me
```

### Consultorios
```
GET    http://localhost:3000/consultorios
POST   http://localhost:3000/consultorios
```

### Pacientes
```
GET    http://localhost:3000/patients
POST   http://localhost:3000/patients
GET    http://localhost:3000/patients/search?q=termino
```

### Consultas
```
POST   http://localhost:3000/consultas
GET    http://localhost:3000/consultas/my-consultas
GET    http://localhost:3000/consultas/patient/:patientId
```

### Uploads
```
POST   http://localhost:3000/uploads/file
GET    http://localhost:3000/uploads/:filename
```

**📚 Ver documentación completa:** `http://localhost:3000/api/docs`

---

## 🔍 Probar Endpoints con Swagger

1. Abre `http://localhost:3000/api/docs` en tu navegador
2. Haz login en `POST /auth/login` con las credenciales admin
3. Copia el `access_token` de la respuesta
4. Haz clic en el botón **"Authorize"** (candado) arriba a la derecha
5. Pega el token y haz clic en **"Authorize"**
6. Ahora puedes probar todos los endpoints protegidos

---

## 🛠️ Solución de Problemas

### El puerto 3000 ya está en uso

**Solución 1:** Detén el proceso que usa el puerto 3000
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <numero_de_pid> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

**Solución 2:** Cambia el puerto en `docker-compose.yml`
```yaml
ports:
  - "3001:3000"  # Ahora usa http://localhost:3001
```

### Error al construir la imagen

```bash
# Limpiar cachés de Docker
docker system prune -a

# Reconstruir desde cero
docker-compose build --no-cache
docker-compose up
```

### Hot-reload no funciona

Asegúrate de que Docker Desktop tenga acceso a la carpeta del proyecto:
- Docker Desktop → Settings → Resources → File Sharing
- Agrega la carpeta del proyecto

### Base de datos corrupta

```bash
# Detener contenedor
docker-compose down

# Eliminar base de datos
rm database.sqlite

# Volver a levantar (se creará nueva BD)
docker-compose up
```

---

## 🔄 Actualizar el Backend

Si el equipo de backend actualiza el código:

```bash
# Detener contenedor
docker-compose down

# Obtener últimos cambios (si usas git)
git pull

# Reconstruir y levantar
docker-compose up --build
```

---

## 💡 Consejos para Frontend

### CORS está habilitado
El backend tiene CORS habilitado por defecto, por lo que puedes hacer peticiones desde cualquier origen en desarrollo.

### Axios Example
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
});

// Login
const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

// Configurar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Fetch Example
```javascript
// Login
const response = await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ email, password }),
});

const data = await response.json();
const token = data.access_token;

// Usar token
const response = await fetch('http://localhost:3000/doctors', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
```

---

## 📦 Estructura de Respuestas

### Login Exitoso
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

### Error 401 (No autorizado)
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### Error 400 (Validación)
```json
{
  "statusCode": 400,
  "message": ["email must be an email"],
  "error": "Bad Request"
}
```

---

## 🎯 Flujo de Trabajo Recomendado

1. **Inicia el backend:** `docker-compose up -d`
2. **Verifica que esté funcionando:** Abre `http://localhost:3000/api/docs`
3. **Desarrolla tu frontend** usando los endpoints
4. **Monitorea logs si hay errores:** `docker-compose logs -f`
5. **Al terminar:** `docker-compose down`

---

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs: `docker-compose logs -f backend`
2. Verifica que Docker Desktop esté corriendo
3. Asegúrate de que el puerto 3000 esté libre
4. Consulta la documentación Swagger: `http://localhost:3000/api/docs`

---

**¡Listo para desarrollar! 🚀**
