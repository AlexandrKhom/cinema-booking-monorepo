import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from '../../domain/entities/ticket.entity';
import { TicketStatus } from '@cinema/shared';

@Injectable()
export class TicketRepository {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
  ) {}

  async findByEventId(eventId: string): Promise<Ticket[]> {
    return this.ticketRepository.find({
      where: { eventId },
      order: { seat: 'ASC' }
    });
  }

  async findByEventIdAndSeat(eventId: string, seat: number): Promise<Ticket | null> {
    return this.ticketRepository.findOne({
      where: { eventId, seat }
    });
  }

  async findById(id: string): Promise<Ticket | null> {
    return this.ticketRepository.findOne({
      where: { id },
      relations: ['event']
    });
  }

  async create(ticketData: Partial<Ticket>): Promise<Ticket> {
    const ticket = this.ticketRepository.create(ticketData);
    return this.ticketRepository.save(ticket);
  }

  async save(ticket: Ticket): Promise<Ticket> {
    return this.ticketRepository.save(ticket);
  }

  async updateStatus(id: string, status: TicketStatus, userId?: string): Promise<Ticket | null> {
    await this.ticketRepository.update(id, { status, userId });
    return this.findById(id);
  }
}
