import { Injectable } from '@nestjs/common';
import { RedisAdapter } from '../../infrastructure/adapters/redis.adapter';
import { GrpcAdapter } from '../../infrastructure/adapters/grpc.adapter';
import { TicketReservedEvent } from '@cinema/shared';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly redisAdapter: RedisAdapter,
    private readonly grpcAdapter: GrpcAdapter,
  ) {}

  async processTicketReservedEvent(event: TicketReservedEvent): Promise<void> {
    try {
      console.log(`Processing ticket reserved event for ticket ${event.ticketId}`);

      // Try to get user email from Redis cache first
      let userEmail = await this.redisAdapter.get(`user:${event.userId}:email`);

      // If not in cache, get from Auth service via gRPC
      if (!userEmail) {
        const user = await this.grpcAdapter.getUserById(event.userId);
        if (user) {
          userEmail = user.email;
          // Cache the email for future use
          await this.redisAdapter.set(`user:${event.userId}:email`, userEmail, 3600); // 1 hour TTL
        }
      }

      if (!userEmail) {
        console.error(`Could not find email for user ${event.userId}`);
        return;
      }

      // Send notification (in a real app, this would send an actual email)
      await this.sendEmailNotification(userEmail, event);

      console.log(`Email sent to user ${userEmail} for ticket ${event.ticketId}`);
    } catch (error) {
      console.error('Error processing ticket reserved event:', error);
      // In a real app, you might want to implement retry logic here
    }
  }

  private async sendEmailNotification(email: string, event: TicketReservedEvent): Promise<void> {
    // In a real application, this would integrate with an email service like SendGrid, AWS SES, etc.
    console.log(`
      ========================================
      EMAIL NOTIFICATION
      ========================================
      To: ${email}
      Subject: Ticket Reserved Successfully
      
      Dear Customer,
      
      Your ticket has been successfully reserved!
      
      Ticket Details:
      - Ticket ID: ${event.ticketId}
      - Event ID: ${event.eventId}
      - Seat Number: ${event.seat}
      - Reserved At: ${event.timestamp}
      
      Thank you for choosing our cinema!
      ========================================
    `);
  }
}
