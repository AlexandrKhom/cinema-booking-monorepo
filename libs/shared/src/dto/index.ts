import { IsEmail, IsNotEmpty, IsString, MinLength, IsInt, Min, IsOptional, IsEnum } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export class AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
  };
}

export class ReserveTicketDto {
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @IsInt()
  @Min(1)
  seat: number;
}

export class TicketDto {
  id: string;
  eventId: string;
  seat: number;
  status: string;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class EventDto {
  id: string;
  name: string;
  date: Date;
  createdAt: Date;
}

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  date: string; // ISO string
}

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @IsInt()
  @Min(1)
  seat: number;

  @IsEnum(['AVAILABLE', 'RESERVED', 'SOLD'])
  @IsOptional()
  status?: string;
}
