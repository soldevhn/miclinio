import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('JWT_SECRET') || 'mi_secreto_super_seguro_para_jwt_2026';
        
        // Log en desarrollo para verificar el secreto
        if (process.env.NODE_ENV === 'development') {
          console.log('JWT Module initialized with secret:', jwtSecret ? `${jwtSecret.substring(0, 10)}...` : 'NOT SET');
        }
        
        return {
          secret: jwtSecret,
          signOptions: { 
            expiresIn: configService.get<string>('JWT_EXPIRATION') || '24h' 
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
