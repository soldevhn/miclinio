import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers?.authorization;

    // Si hay un error, lanzarlo
    if (err) {
      throw err;
    }

    // Si no hay usuario, verificar por qué
    if (!user) {
      // Verificar si hay token en el header
      if (!authHeader) {
        throw new UnauthorizedException('No se proporcionó token de autenticación');
      }

      // Si hay info sobre el error del token
      if (info) {
        if (info.name === 'TokenExpiredError') {
          throw new UnauthorizedException('Token expirado. Por favor, inicia sesión nuevamente');
        }
        if (info.name === 'JsonWebTokenError') {
          throw new UnauthorizedException('Token inválido. Verifica que el token sea correcto');
        }
        if (info.name === 'NotBeforeError') {
          throw new UnauthorizedException('Token no válido aún');
        }
        // Error genérico
        throw new UnauthorizedException(`Error de autenticación: ${info.message || 'Token inválido'}`);
      }

      // Error genérico si no hay más información
      throw new UnauthorizedException('Token inválido o expirado');
    }

    return user;
  }
}
