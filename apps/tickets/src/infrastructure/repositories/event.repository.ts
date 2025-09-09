import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../domain/entities/event.entity';

@Injectable()
export class EventRepository {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  async findById(id: string): Promise<Event | null> {
    return this.eventRepository.findOne({ 
      where: { id },
      relations: ['tickets']
    });
  }

  async findAll(): Promise<Event[]> {
    return this.eventRepository.find({
      relations: ['tickets'],
      order: { date: 'ASC' }
    });
  }

  async create(eventData: Partial<Event>): Promise<Event> {
    const event = this.eventRepository.create(eventData);
    return this.eventRepository.save(event);
  }

  async save(event: Event): Promise<Event> {
    return this.eventRepository.save(event);
  }
}
