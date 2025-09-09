import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '../../infrastructure/repositories/user.repository';
import { RedisAdapter } from '../../infrastructure/adapters/redis.adapter';
import { RegisterDto, LoginDto, AuthResponseDto } from '@cinema/shared';
import { JwtPayload } from '@cinema/shared';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly redisAdapter: RedisAdapter,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password } = registerDto;

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const user = await this.userRepository.create({
      email,
      passwordHash,
    });

    const tokens = await this.generateTokens(user);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async validateToken(token: string): Promise<{ userId: string; email: string } | null> {
    try {
      const payload = this.jwtService.verify(token) as JwtPayload;

      const isBlacklisted = await this.redisAdapter.exists(`blacklist:${token}`);
      if (isBlacklisted) {
        return null;
      }

      return {
        userId: payload.sub,
        email: payload.email,
      };
    } catch (error) {
      return null;
    }
  }

  async getUserById(userId: string): Promise<{ id: string; email: string } | null> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
    };
  }

  async refreshToken(refreshToken: string): Promise<AuthResponseDto> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      }) as JwtPayload;

      const user = await this.userRepository.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(user);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: user.id,
          email: user.email,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(accessToken: string, refreshToken: string): Promise<void> {
    const accessTokenPayload = this.jwtService.decode(accessToken) as JwtPayload;
    const refreshTokenPayload = this.jwtService.decode(refreshToken) as JwtPayload;

    if (accessTokenPayload?.exp) {
      const accessTokenTtl = accessTokenPayload.exp - Math.floor(Date.now() / 1000);
      if (accessTokenTtl > 0) {
        await this.redisAdapter.set(`blacklist:${accessToken}`, 'true', accessTokenTtl);
      }
    }

    if (refreshTokenPayload?.exp) {
      const refreshTokenTtl = refreshTokenPayload.exp - Math.floor(Date.now() / 1000);
      if (refreshTokenTtl > 0) {
        await this.redisAdapter.set(`blacklist:${refreshToken}`, 'true', refreshTokenTtl);
      }
    }
  }

  private async generateTokens(user: any): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    });

    const refreshTokenTtl = 7 * 24 * 60 * 60; // 7 days in seconds
    await this.redisAdapter.set(`refresh:${user.id}`, refreshToken, refreshTokenTtl);

    return { accessToken, refreshToken };
  }
}
