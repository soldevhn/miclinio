# Frontend - Sistema de Gestión Médica

Frontend desarrollado con Next.js 16, TypeScript y Tailwind CSS para el sistema de gestión de consultas médicas.

## 🚀 Características

- ✅ Autenticación JWT
- ✅ Dashboard diferenciado para Admin y Doctor
- ✅ Gestión de médicos (Admin)
- ✅ Gestión de consultorios (Admin)
- ✅ Gestión de pacientes
- ✅ Formulario completo de consultas médicas
- ✅ Historial de consultas por paciente
- ✅ Interfaz moderna y responsive con Tailwind CSS
- ✅ TypeScript para type safety

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Backend corriendo en `http://localhost:3000`

## 🔧 Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

Editar `.env` y configurar:
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

3. Ejecutar en desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3001` (o el puerto que Next.js asigne).

## 📁 Estructura del Proyecto

```
frontend/
├── app/                    # Páginas y rutas de Next.js
│   ├── login/             # Página de login
│   ├── dashboard/         # Dashboard principal
│   ├── doctors/           # Gestión de médicos (Admin)
│   ├── consultorios/      # Gestión de consultorios (Admin)
│   ├── patients/          # Gestión de pacientes
│   └── consultas/          # Consultas médicas (Doctor)
├── components/            # Componentes reutilizables
│   └── Layout.tsx         # Layout principal con navegación
├── contexts/              # Contextos de React
│   └── AuthContext.tsx    # Contexto de autenticación
├── lib/                   # Utilidades y servicios
│   ├── api.ts             # Servicio API para backend
│   └── types.ts           # Tipos TypeScript
└── public/                # Archivos estáticos
    └── logo*.jpeg         # Logos de la aplicación
```

## 🔐 Credenciales de Prueba

- **Admin**: `admin@hospital.com` / `Admin123!`
- **Doctor**: (crear desde el panel de admin)

## 🎨 Características de UI

- Diseño responsive con Tailwind CSS
- Navegación lateral con menú contextual según rol
- Formularios modales para crear/editar
- Alertas y mensajes de error
- Indicadores de carga
- Información médica importante (APD y Alergias) destacada en rojo

## 📝 Funcionalidades por Rol

### Administrador
- ✅ Gestión completa de médicos
- ✅ Gestión de consultorios
- ✅ Ver todos los pacientes
- ✅ Dashboard con estadísticas

### Doctor
- ✅ Crear y gestionar consultas médicas
- ✅ Ver historial de pacientes
- ✅ Formulario completo de consulta con:
  - HEA (Historia de Enfermedad Actual)
  - Examen Físico
  - Diagnóstico (Dx)
  - Tratamiento (Tx)
  - Signos vitales opcionales
- ✅ Visualización de APD y Alergias en rojo

## 🛠️ Scripts Disponibles

- `npm run dev` - Inicia servidor de desarrollo
- `npm run build` - Construye para producción
- `npm run start` - Inicia servidor de producción
- `npm run lint` - Ejecuta el linter

## 🔗 Integración con Backend

El frontend se comunica con el backend mediante:
- Endpoint base: `http://localhost:3000` (configurable en `.env`)
- Autenticación: JWT Bearer Token
- Todas las peticiones incluyen el token en el header `Authorization`

## 📱 Responsive Design

La aplicación está completamente responsive y funciona en:
- Desktop
- Tablet
- Mobile

## 🎯 Próximas Mejoras

- [ ] Subida de archivos adjuntos en consultas
- [ ] Búsqueda avanzada de pacientes
- [ ] Exportación de consultas a PDF
- [ ] Notificaciones en tiempo real
- [ ] Modo oscuro
