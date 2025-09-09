import { TicketsDataSource as AppDataSource } from './data-source';
import { Event } from '../domain/entities/event.entity';
import { Ticket } from '../domain/entities/ticket.entity';
import { TicketStatus } from '@cinema/shared';

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connection initialized');

    const eventRepository = AppDataSource.getRepository(Event);
    const ticketRepository = AppDataSource.getRepository(Ticket);

    // Check if events already exist
    const existingEvents = await eventRepository.count();
    if (existingEvents > 0) {
      console.log('Events already exist, skipping seed');
      return;
    }

    // Create test events
    const events = [
      {
        name: 'Avengers: Endgame',
        date: new Date('2024-02-15T19:00:00Z'),
      },
      {
        name: 'Spider-Man: No Way Home',
        date: new Date('2024-02-16T20:30:00Z'),
      },
      {
        name: 'The Batman',
        date: new Date('2024-02-17T18:00:00Z'),
      },
    ];

    for (const eventData of events) {
      const event = eventRepository.create(eventData);
      const savedEvent = await eventRepository.save(event);
      console.log(`Created event: ${savedEvent.name}`);

      // Create tickets for each event (50 seats each)
      for (let seat = 1; seat <= 50; seat++) {
        const ticket = ticketRepository.create({
          eventId: savedEvent.id,
          seat,
          status: TicketStatus.AVAILABLE,
        });
        await ticketRepository.save(ticket);
      }
      console.log(`Created 50 tickets for event: ${savedEvent.name}`);
    }

    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

seed();
