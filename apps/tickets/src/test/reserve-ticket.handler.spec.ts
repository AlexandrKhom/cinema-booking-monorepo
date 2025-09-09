import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ReserveTicketHandler } from '../application/handlers/reserve-ticket.handler';
import { ReserveTicketCommand } from '../application/commands/reserve-ticket.command';
import { TicketRepository } from '../infrastructure/repositories/ticket.repository';
import { EventRepository } from '../infrastructure/repositories/event.repository';
import { RedisAdapter } from '../infrastructure/adapters/redis.adapter';
import { KafkaAdapter } from '../infrastructure/adapters/kafka.adapter';
import { TicketStatus } from '@cinema/shared';

describe('ReserveTicketHandler', () => {
  let handler: ReserveTicketHandler;
  let ticketRepository: jest.Mocked<TicketRepository>;
  let eventRepository: jest.Mocked<EventRepository>;
  let redisAdapter: jest.Mocked<RedisAdapter>;
  let kafkaAdapter: jest.Mocked<KafkaAdapter>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReserveTicketHandler,
        {
          provide: TicketRepository,
          useValue: {
            findByEventIdAndSeat: jest.fn(),
            updateStatus: jest.fn(),
            findById: jest.fn(),
          },
        },
        {
          provide: EventRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: RedisAdapter,
          useValue: {
            setWithLock: jest.fn(),
            del: jest.fn(),
          },
        },
        {
          provide: KafkaAdapter,
          useValue: {
            publishEvent: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<ReserveTicketHandler>(ReserveTicketHandler);
    ticketRepository = module.get(TicketRepository);
    eventRepository = module.get(EventRepository);
    redisAdapter = module.get(RedisAdapter);
    kafkaAdapter = module.get(KafkaAdapter);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    const command = new ReserveTicketCommand('event-id', 1, 'user-id');

    it('should successfully reserve a ticket', async () => {
      const mockEvent = {
        id: 'event-id',
        name: 'Test Event',
        date: new Date(),
        createdAt: new Date(),
        tickets: [],
      };

      const mockTicket = {
        id: 'ticket-id',
        eventId: 'event-id',
        seat: 1,
        status: TicketStatus.AVAILABLE,
        createdAt: new Date(),
        updatedAt: new Date(),
        event: mockEvent,
      };

      const mockUpdatedTicket = {
        ...mockTicket,
        status: TicketStatus.RESERVED,
        userId: 'user-id',
      };

      eventRepository.findById.mockResolvedValue(mockEvent);
      ticketRepository.findByEventIdAndSeat.mockResolvedValue(mockTicket);
      redisAdapter.setWithLock.mockResolvedValue(true);
      ticketRepository.updateStatus.mockResolvedValue(mockUpdatedTicket);
      kafkaAdapter.publishEvent.mockResolvedValue(undefined);
      redisAdapter.del.mockResolvedValue(undefined);

      const result = await handler.execute(command);

      expect(result).toEqual(mockUpdatedTicket);
      expect(eventRepository.findById).toHaveBeenCalledWith('event-id');
      expect(ticketRepository.findByEventIdAndSeat).toHaveBeenCalledWith('event-id', 1);
      expect(redisAdapter.setWithLock).toHaveBeenCalledWith(
        'reserve:user-id:event-id:1',
        '1',
        300
      );
      expect(ticketRepository.updateStatus).toHaveBeenCalledWith(
        'ticket-id',
        TicketStatus.RESERVED,
        'user-id'
      );
      expect(kafkaAdapter.publishEvent).toHaveBeenCalledWith('ticket.reserved', expect.any(Object));
    });

    it('should throw NotFoundException if event does not exist', async () => {
      eventRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if ticket does not exist', async () => {
      const mockEvent = {
        id: 'event-id',
        name: 'Test Event',
        date: new Date(),
        createdAt: new Date(),
        tickets: [],
      };

      eventRepository.findById.mockResolvedValue(mockEvent);
      ticketRepository.findByEventIdAndSeat.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if ticket is not available', async () => {
      const mockEvent = {
        id: 'event-id',
        name: 'Test Event',
        date: new Date(),
        createdAt: new Date(),
        tickets: [],
      };

      const mockTicket = {
        id: 'ticket-id',
        eventId: 'event-id',
        seat: 1,
        status: TicketStatus.RESERVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        event: mockEvent,
      };

      eventRepository.findById.mockResolvedValue(mockEvent);
      ticketRepository.findByEventIdAndSeat.mockResolvedValue(mockTicket);

      await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if reservation is already in progress', async () => {
      const mockEvent = {
        id: 'event-id',
        name: 'Test Event',
        date: new Date(),
        createdAt: new Date(),
        tickets: [],
      };

      const mockTicket = {
        id: 'ticket-id',
        eventId: 'event-id',
        seat: 1,
        status: TicketStatus.AVAILABLE,
        createdAt: new Date(),
        updatedAt: new Date(),
        event: mockEvent,
      };

      eventRepository.findById.mockResolvedValue(mockEvent);
      ticketRepository.findByEventIdAndSeat.mockResolvedValue(mockTicket);
      redisAdapter.setWithLock.mockResolvedValue(false);

      await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    });
  });
});
