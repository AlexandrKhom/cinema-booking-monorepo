import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserByIdRequest, UserResponse } from '@cinema/shared';

@Injectable()
export class GrpcAdapter {
  constructor(private configService: ConfigService) {}

  async getUserById(userId: string): Promise<{ id: string; email: string } | null> {
    try {
      // В реальном приложении здесь был бы gRPC вызов к Auth Service
      console.log(`Getting user by ID: ${userId}`);
      
      return {
        id: userId,
        email: 'mock@example.com',
      };
    } catch (error) {
      console.error('gRPC get user error:', error);
      return null;
    }
  }
}
