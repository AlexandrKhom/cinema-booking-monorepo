// Proto definitions for gRPC services

export const AUTH_PROTO_PATH = 'libs/shared/proto/auth.proto';

export interface ValidateRequest {
  token: string;
}

export interface ValidateResponse {
  valid: boolean;
  userId?: string;
  email?: string;
  error?: string;
}

export interface UserByIdRequest {
  userId: string;
}

export interface UserResponse {
  id: string;
  email: string;
  error?: string;
}
