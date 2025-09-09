import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ReserveTicketCommand } from '../commands/reserve-ticket.command';
import { TicketRepository } from '../../infrastructure/repositories/ticket.repository';
import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { RedisAdapter } from '../../infrastructure/adapters/redis.adapter';
import { KafkaAdapter } from '../../infrastructure/adapters/kafka.adapter';
import { TicketStatus, TicketReservedEvent } from '@cinema/shared';

@CommandHandler(ReserveTicketCommand)
export class ReserveTicketHandler implements ICommandHandler<ReserveTicketCommand> {
  constructor(
    private readonly ticketRepository: TicketRepository,
    private readonly eventRepository: EventRepository,
    private readonly redisAdapter: RedisAdapter,
    private readonly kafkaAdapter: KafkaAdapter,
  ) {}

  async execute(command: ReserveTicketCommand): Promise<any> {
    const { eventId, seat, userId } = command;

    // Check if event exists
    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check if ticket exists and is available
    const ticket = await this.ticketRepository.findByEventIdAndSeat(eventId, seat);
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.status !== TicketStatus.AVAILABLE) {
      throw new ConflictException('Ticket is not available');
    }

    // Check for idempotency using Redis lock
    const lockKey = `reserve:${userId}:${eventId}:${seat}`;
    const lockAcquired = await this.redisAdapter.setWithLock(lockKey, '1', 300); // 5 minutes TTL

    if (!lockAcquired) {
      throw new ConflictException('Reservation already in progress');
    }

    try {
      // Update ticket status
      const updatedTicket = await this.ticketRepository.updateStatus(
        ticket.id,
        TicketStatus.RESERVED,
        userId,
      );

      if (!updatedTicket) {
        throw new Error('Failed to update ticket status');
      }

      // Invalidate cache
      await this.redisAdapter.del(`tickets:${eventId}`);

      // Publish event to Kafka
      const event: TicketReservedEvent = {
        ticketId: updatedTicket.id,
        eventId: updatedTicket.eventId,
        seat: updatedTicket.seat,
        userId: updatedTicket.userId!,
        timestamp: new Date(),
      };

      await this.kafkaAdapter.publishEvent('ticket.reserved', event);

      return updatedTicket;
    } catch (error) {
      // Release lock on error
      await this.redisAdapter.del(lockKey);
      throw error;
    }
  }
}
