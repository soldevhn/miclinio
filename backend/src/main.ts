import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  // Habilitar CORS con configuración específica
  // Permitir tanto puerto 3000 como 3001 (Next.js puede usar cualquiera)
  const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL]
    : ['http://localhost:3000', 'http://localhost:3001'];

  app.enableCors({
    origin: (origin, callback) => {
      // Permitir requests sin origin (como Postman, mobile apps, etc.)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        // En desarrollo, permitir cualquier localhost
        if (process.env.NODE_ENV !== 'production' && origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión de Consultas Médicas')
    .setDescription('API para la gestión de consultas médicas, médicos, pacientes y consultorios')
    .setVersion('1.0')
    .addTag('Autenticación', 'Endpoints de autenticación y login')
    .addTag('Usuarios', 'Gestión de usuarios del sistema')
    .addTag('Médicos', 'Gestión de médicos')
    .addTag('Consultorios', 'Gestión de consultorios médicos')
    .addTag('Pacientes', 'Gestión de pacientes')
    .addTag('Consultas Médicas', 'Gestión de consultas médicas y historiales')
    .addTag('Uploads', 'Gestión de archivos multimedia')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'API Docs - Sistema Médico',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`\n🚀 Aplicación corriendo en: http://localhost:${port}`);
  console.log(`📚 Documentación Swagger: http://localhost:${port}/api/docs`);
  console.log(`\n📋 Credenciales de prueba:`);
  console.log(`   Admin: admin@hospital.com / Admin123!`);
  console.log(`   (Debes crear el usuario admin manualmente después de iniciar)\n`);
}
bootstrap();
