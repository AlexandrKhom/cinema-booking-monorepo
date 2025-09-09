import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthService } from '../../application/services/auth.service';
import { ValidateRequest, ValidateResponse, UserByIdRequest, UserResponse } from '@cinema/shared';

@Controller()
export class AuthGrpcController {
  constructor(private readonly authService: AuthService) {}

  @GrpcMethod('AuthService', 'Validate')
  async validate(request: ValidateRequest): Promise<ValidateResponse> {
    try {
      const result = await this.authService.validateToken(request.token);
      
      if (!result) {
        return {
          valid: false,
          error: 'Invalid token',
        };
      }

      return {
        valid: true,
        userId: result.userId,
        email: result.email,
      };
    } catch (error) {
      return {
        valid: false,
        error: error.message || 'Token validation failed',
      };
    }
  }

  @GrpcMethod('AuthService', 'GetUser')
  async getUser(request: UserByIdRequest): Promise<UserResponse> {
    try {
      const user = await this.authService.getUserById(request.userId);
      
      if (!user) {
        return {
          id: '',
          email: '',
          error: 'User not found',
        };
      }

      return {
        id: user.id,
        email: user.email,
      };
    } catch (error) {
      return {
        id: '',
        email: '',
        error: error.message || 'Failed to get user',
      };
    }
  }
}
