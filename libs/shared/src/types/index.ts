export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface Event {
  id: string;
  name: string;
  date: Date;
  createdAt: Date;
}

export interface Ticket {
  id: string;
  eventId: string;
  seat: number;
  status: TicketStatus;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum TicketStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  SOLD = 'SOLD'
}

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface KafkaEvent {
  type: string;
  data: any;
  timestamp: Date;
  userId?: string;
}

export interface TicketReservedEvent {
  ticketId: string;
  eventId: string;
  seat: number;
  userId: string;
  timestamp: Date;
}
