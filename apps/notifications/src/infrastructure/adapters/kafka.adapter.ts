import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Consumer } from 'kafkajs';

@Injectable()
export class KafkaAdapter implements OnModuleInit, OnModuleDestroy {
  private kafka: Kafka;
  private consumer: Consumer;

  constructor(private configService: ConfigService) {
    this.kafka = new Kafka({
      clientId: this.configService.get('KAFKA_CLIENT_ID', 'cinema-booking'),
      brokers: [this.configService.get('KAFKA_BROKER', 'localhost:9092')],
    });
    this.consumer = this.kafka.consumer({
      groupId: this.configService.get('KAFKA_GROUP_ID', 'cinema-group'),
    });
  }

  async onModuleInit() {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: 'ticket.reserved' });
    
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value?.toString() || '{}');
          console.log(`Received event from topic ${topic}:`, event);
          
          // Process the event
          await this.processTicketReservedEvent(event);
        } catch (error) {
          console.error('Error processing message:', error);
        }
      },
    });
  }

  async onModuleDestroy() {
    await this.consumer.disconnect();
  }

  private async processTicketReservedEvent(event: any): Promise<void> {
    // This will be implemented in the service layer
    console.log(`Processing ticket reserved event: ${JSON.stringify(event)}`);
  }
}
