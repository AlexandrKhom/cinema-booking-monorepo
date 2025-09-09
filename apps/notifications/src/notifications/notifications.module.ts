import { Module } from '@nestjs/common';
import { RedisAdapter } from '../infrastructure/adapters/redis.adapter';
import { GrpcAdapter } from '../infrastructure/adapters/grpc.adapter';
import { KafkaAdapter } from '../infrastructure/adapters/kafka.adapter';
import { NotificationsService } from '../application/services/notifications.service';

@Module({
  providers: [
    RedisAdapter,
    GrpcAdapter,
    KafkaAdapter,
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
