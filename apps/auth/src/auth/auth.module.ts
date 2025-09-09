import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../domain/entities/user.entity';
import { UserRepository } from '../infrastructure/repositories/user.repository';
import { RedisAdapter } from '../infrastructure/adapters/redis.adapter';
import { AuthService } from '../application/services/auth.service';
import { AuthController } from '../presentation/http/auth.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET', 'your-secret-key'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRES_IN', '15m'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [UserRepository, RedisAdapter, AuthService],
  exports: [AuthService],
})
export class AuthModule {}
