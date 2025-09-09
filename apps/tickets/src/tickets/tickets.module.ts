import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { Event } from '../domain/entities/event.entity';
import { Ticket } from '../domain/entities/ticket.entity';
import { EventRepository } from '../infrastructure/repositories/event.repository';
import { TicketRepository } from '../infrastructure/repositories/ticket.repository';
import { RedisAdapter } from '../infrastructure/adapters/redis.adapter';
import { KafkaAdapter } from '../infrastructure/adapters/kafka.adapter';
import { GrpcAdapter } from '../infrastructure/adapters/grpc.adapter';
import { TicketsService } from '../application/services/tickets.service';
import { ReserveTicketHandler } from '../application/handlers/reserve-ticket.handler';
import { TicketResolver } from '../presentation/graphql/ticket.resolver';
import { JwtAuthGuard } from '../presentation/guards/jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, Ticket]),
    CqrsModule,
  ],
  providers: [
    EventRepository,
    TicketRepository,
    RedisAdapter,
    KafkaAdapter,
    GrpcAdapter,
    TicketsService,
    ReserveTicketHandler,
    TicketResolver,
    JwtAuthGuard,
  ],
  exports: [TicketsService],
})
export class TicketsModule {}
