import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TicketsService } from '../../application/services/tickets.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Ticket, Event, CreateEventInput } from './dto/ticket.dto';

@Resolver()
export class TicketResolver {
  constructor(private readonly ticketsService: TicketsService) {}

  @Query(() => [Ticket])
  async tickets(@Args('eventId') eventId: string): Promise<Ticket[]> {
    return this.ticketsService.getTicketsByEventId(eventId);
  }

  @Query(() => Event, { nullable: true })
  async event(@Args('id') id: string): Promise<Event | null> {
    try {
      return await this.ticketsService.getEventById(id);
    } catch (error) {
      return null;
    }
  }

  @Query(() => [Event])
  async events(): Promise<Event[]> {
    return this.ticketsService.getAllEvents();
  }

  @Mutation(() => Ticket)
  @UseGuards(JwtAuthGuard)
  async reserveTicket(
    @Args('eventId') eventId: string,
    @Args('seat', { type: () => Number }) seat: number,
    @Context() context: any,
  ): Promise<Ticket> {
    const userId = context.req.user.userId;
    return this.ticketsService.reserveTicket(eventId, seat, userId);
  }

  @Mutation(() => Event)
  async createEvent(@Args('input') input: CreateEventInput): Promise<Event> {
    return this.ticketsService.createEvent(input.name, new Date(input.date));
  }
}
