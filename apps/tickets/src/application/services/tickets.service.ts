import { Injectable, NotFoundException } from '@nestjs/common';
import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { TicketRepository } from '../../infrastructure/repositories/ticket.repository';
import { RedisAdapter } from '../../infrastructure/adapters/redis.adapter';
import { CommandBus } from '@nestjs/cqrs';
import { ReserveTicketCommand } from '../commands/reserve-ticket.command';

@Injectable()
export class TicketsService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly ticketRepository: TicketRepository,
    private readonly redisAdapter: RedisAdapter,
    private readonly commandBus: CommandBus,
  ) {}

  async getTicketsByEventId(eventId: string): Promise<any[]> {
    const cacheKey = `tickets:${eventId}`;
    const cachedTickets = await this.redisAdapter.get(cacheKey);

    if (cachedTickets) {
      return JSON.parse(cachedTickets);
    }

    const tickets = await this.ticketRepository.findByEventId(eventId);

    await this.redisAdapter.set(cacheKey, JSON.stringify(tickets), 300);

    return tickets;
  }

  async getEventById(eventId: string): Promise<any> {
    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  async getAllEvents(): Promise<any[]> {
    return this.eventRepository.findAll();
  }

  async reserveTicket(eventId: string, seat: number, userId: string): Promise<any> {
    const command = new ReserveTicketCommand(eventId, seat, userId);
    return this.commandBus.execute(command);
  }

  async createEvent(name: string, date: Date): Promise<any> {
    return this.eventRepository.create({ name, date });
  }

  async createTicketsForEvent(eventId: string, totalSeats: number): Promise<any[]> {
    const tickets = [];
    
    for (let seat = 1; seat <= totalSeats; seat++) {
      const ticket = await this.ticketRepository.create({
        eventId,
        seat,
        status: 'AVAILABLE' as any,
      });
      tickets.push(ticket);
    }

    return tickets;
  }
}
