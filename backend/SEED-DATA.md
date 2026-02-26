# 🌱 Guía de Datos de Prueba (Seed Data)

Esta guía explica cómo usar el sistema de datos de prueba para facilitar el desarrollo y testing del sistema.

## 📋 Descripción General

El sistema incluye un módulo especial para cargar y limpiar datos de prueba fácilmente. Esto es útil para:

- ✅ Desarrollo del frontend sin crear datos manualmente
- ✅ Testing y demos del sistema
- ✅ Resetear la base de datos rápidamente
- ✅ Tener datos realistas para pruebas

## 🎯 Datasets Disponibles

### 1. Dataset Completo (`full-dataset.json`)

**Incluye:**
- 3 usuarios doctores (además del admin)
- 2 consultorios
- 3 doctores con especialidades diferentes
- 5 pacientes con historiales variados
- 4 consultas médicas completas con datos realistas
- Referencias a archivos adjuntos (imágenes, PDFs)

**Credenciales de los doctores:**
- `dr.garcia@hospital.com` / `Doctor123!` (Cardiología)
- `dra.martinez@hospital.com` / `Doctor123!` (Pediatría)
- `dr.rodriguez@hospital.com` / `Doctor123!` (Medicina Interna)

**Pacientes incluidos:**
- María González (38 años) - Hipertensión, Diabetes
- Juan Ramírez (31 años) - Asma bronquial
- Ana Fernández (45 años) - Hipotiroidismo
- Pedro Sánchez (62 años) - Múltiples comorbilidades
- Sofía López (8 años) - Pediátrica

### 2. Dataset Mínimo (`minimal-dataset.json`)

**Incluye:**
- 1 usuario doctor
- 1 consultorio
- 1 doctor
- 1 paciente

**Credenciales:**
- `doctor@hospital.com` / `Doctor123!`

**Ideal para:**
- Pruebas básicas
- Desarrollo inicial
- Demos simples

---

## 🚀 Cómo Usar los Datos de Prueba

### Paso 1: Iniciar la Aplicación

```bash
npm run start:dev
```

O con Docker:
```bash
docker-compose up
```

### Paso 2: Login como Admin

1. Ve a Swagger: `http://localhost:3000/api/docs`
2. Ejecuta `POST /auth/login` con:
   ```json
   {
     "email": "admin@hospital.com",
     "password": "Admin123!"
   }
   ```
3. Copia el `access_token`
4. Haz clic en **"Authorize"** y pega el token

### Paso 3: Cargar Datos de Prueba

Busca la sección **"🌱 Seed Data"** en Swagger y ejecuta:

#### Opción A: Dataset Completo
```
POST /seed/full
```

#### Opción B: Dataset Mínimo
```
POST /seed/minimal
```

### Paso 4: (Opcional) Copiar Imágenes de Ejemplo

Si el dataset incluye archivos adjuntos, copia las imágenes:

```
POST /seed/images/full
```

---

## 📁 Estructura de Archivos

```
seed-data/
├── full-dataset.json      # Datos completos
├── minimal-dataset.json   # Datos mínimos
└── images/                # Imágenes de ejemplo
    ├── radiografia-torax-20260115.jpg
    ├── electrocardiograma-20260115.jpg
    └── laboratorios-noviembre-2025.pdf
```

---

## 🖼️ Configurar Imágenes de Ejemplo

Para que las consultas con archivos adjuntos funcionen correctamente:

### 1. Crear la carpeta de imágenes

```bash
mkdir seed-data/images
```

### 2. Copiar tus imágenes con estos nombres exactos:

**Para el dataset completo, necesitas:**

```
seed-data/images/
├── radiografia-torax-20260115.jpg
├── electrocardiograma-20260115.jpg
└── laboratorios-noviembre-2025.pdf
```

**Recomendaciones:**
- Usa imágenes médicas genéricas o de ejemplo
- Tamaño recomendado: menos de 2MB cada una
- Formatos: JPG, PNG, PDF

### 3. Copiar las imágenes al sistema

Después de cargar los datos, ejecuta en Swagger:

```
POST /seed/images/full
```

Esto copiará las imágenes de `seed-data/images/` a `uploads/`

---

## 🧹 Limpiar la Base de Datos

Para resetear todo y empezar de nuevo:

```
DELETE /seed/clean
```

**⚠️ ADVERTENCIA:** Esto eliminará:
- Todas las consultas
- Todos los pacientes
- Todos los doctores
- Todos los consultorios
- Todos los usuarios **EXCEPTO** `admin@hospital.com`

---

## 📝 Endpoints Disponibles

### Seed Data

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/seed/full` | Cargar dataset completo |
| POST | `/seed/minimal` | Cargar dataset mínimo |
| POST | `/seed/images/:dataset` | Copiar imágenes de ejemplo |
| DELETE | `/seed/clean` | Limpiar toda la BD (excepto admin) |

### Respuestas

#### Cargar datos exitosamente:
```json
{
  "message": "Datos completos cargados exitosamente",
  "results": {
    "users": 3,
    "doctors": 3,
    "consultorios": 2,
    "patients": 5,
    "consultas": 4
  }
}
```

#### Limpiar BD exitosamente:
```json
{
  "message": "Base de datos limpiada exitosamente (excepto admin principal)",
  "deleted": {
    "consultas": 4,
    "patients": 5,
    "doctors": 3,
    "consultorios": 2,
    "users": 3
  }
}
```

---

## 🔄 Flujo de Trabajo Recomendado

### Para Desarrollo Frontend

1. **Inicio del día:**
   ```bash
   docker-compose up -d
   ```

2. **Cargar datos frescos:**
   - Login como admin en Swagger
   - `POST /seed/clean` (limpiar)
   - `POST /seed/full` (cargar datos completos)
   - `POST /seed/images/full` (copiar imágenes)

3. **Desarrollar:**
   - Usa las credenciales de los doctores para probar
   - Datos realistas listos para usar
   - Consultas con historial completo

4. **Si necesitas resetear:**
   - `DELETE /seed/clean`
   - `POST /seed/minimal` (para pruebas rápidas)

### Para Testing

```bash
# Setup
POST /seed/clean
POST /seed/full
POST /seed/images/full

# ... hacer pruebas ...

# Teardown
DELETE /seed/clean
```

---

## 🎯 Casos de Uso por Dataset

### Dataset Completo - Usar para:

- ✅ Probar listados con múltiples registros
- ✅ Testing de filtros y búsquedas
- ✅ Historial de consultas de pacientes
- ✅ Diferentes especialidades médicas
- ✅ Consultas con archivos adjuntos
- ✅ Demos completas del sistema
- ✅ Testing de relaciones (consultorio → doctores)

### Dataset Mínimo - Usar para:

- ✅ Pruebas básicas de CRUD
- ✅ Desarrollo inicial de componentes
- ✅ Testing unitario
- ✅ Verificar funcionalidad básica
- ✅ Demos rápidas

---

## 📊 Datos de las Consultas

Las consultas incluidas tienen **datos médicos realistas** con:

- ✅ Historias clínicas detalladas (HEA)
- ✅ Exámenes físicos completos
- ✅ Diagnósticos precisos con códigos
- ✅ Tratamientos con dosis y frecuencias
- ✅ Signos vitales
- ✅ Observaciones médicas
- ✅ Referencias a archivos adjuntos

**Especialidades cubiertas:**
- Cardiología (Síndrome coronario agudo)
- Pediatría (Rinofaringitis viral)
- Medicina Interna (Control de crónicos, Asma)

---

## 🔐 Seguridad

**⚠️ IMPORTANTE:**

- Este módulo debe usarse **SOLO EN DESARROLLO**
- **NUNCA** habilitar en producción
- Los endpoints requieren autenticación de **Admin**
- Las contraseñas de prueba son débiles intencionalmente

**Para producción:**
1. Remover el módulo `SeedDataModule` del `app.module.ts`
2. O proteger con variable de entorno:
   ```typescript
   // app.module.ts
   imports: [
     ...(process.env.NODE_ENV === 'development' ? [SeedDataModule] : [])
   ]
   ```

---

## 🛠️ Solución de Problemas

### Error: "email already exists"

Los datos ya están cargados. Limpia primero:
```
DELETE /seed/clean
POST /seed/full
```

### Error: "File not found" al copiar imágenes

Verifica que existan las imágenes en `seed-data/images/` con los nombres exactos.

### Los archivos adjuntos no se ven

1. Verifica que las imágenes estén en `uploads/`
2. Ejecuta `POST /seed/images/full`
3. Verifica permisos de la carpeta `uploads/`

### Limpiar no funciona

Asegúrate de estar autenticado como admin y tener el rol correcto.

---

## 📱 Desde Postman/Insomnia

### 1. Login
```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "Admin123!"
}
```

### 2. Cargar datos
```http
POST http://localhost:3000/seed/full
Authorization: Bearer {tu_token}
```

### 3. Limpiar
```http
DELETE http://localhost:3000/seed/clean
Authorization: Bearer {tu_token}
```

---

## 💡 Tips Adicionales

1. **Reutilizar tokens:** Los tokens JWT duran 24 horas, guarda uno para el día

2. **Automatizar:** Crea un script que limpie y cargue:
   ```bash
   # scripts/reset-db.sh
   curl -X DELETE http://localhost:3000/seed/clean \
     -H "Authorization: Bearer $TOKEN"
   
   curl -X POST http://localhost:3000/seed/full \
     -H "Authorization: Bearer $TOKEN"
   ```

3. **Testing automatizado:** Usa estos endpoints en tus tests E2E

4. **Modificar datos:** Edita los archivos JSON en `seed-data/` según tus necesidades

---

## 📚 Archivos Relacionados

- **Código fuente:** `src/seed-data/`
- **JSON datasets:** `seed-data/*.json`
- **Imágenes:** `seed-data/images/`
- **Documentación API:** `http://localhost:3000/api/docs` → Sección "🌱 Seed Data"

---

**¡Listo para desarrollar con datos de prueba realistas! 🚀**
