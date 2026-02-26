import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET') || 'mi_secreto_super_seguro_para_jwt_2026';
    
    // Log en desarrollo para verificar el secreto
    if (process.env.NODE_ENV === 'development') {
      console.log('JWT Strategy initialized with secret:', jwtSecret ? `${jwtSecret.substring(0, 10)}...` : 'NOT SET');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: any) {
    // Verificar que el payload tenga los campos necesarios
    if (!payload || !payload.sub) {
      throw new UnauthorizedException('Token inválido: payload incompleto');
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.sub, isActive: true },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado o inactivo');
    }

    // Retornar el usuario completo con id y userId para compatibilidad
    return { 
      id: user.id,
      userId: user.id, 
      email: user.email, 
      role: user.role 
    };
  }
}
