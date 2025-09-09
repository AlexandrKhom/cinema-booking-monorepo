import { ObjectType, Field, ID, Int, InputType, registerEnumType } from '@nestjs/graphql';
import { TicketStatus } from '@cinema/shared';

registerEnumType(TicketStatus, {
  name: 'TicketStatus',
});

@ObjectType()
export class Ticket {
  @Field(() => ID)
  id: string;

  @Field(() => ID)
  eventId: string;

  @Field(() => Int)
  seat: number;

  @Field(() => TicketStatus)
  status: TicketStatus;

  @Field(() => ID, { nullable: true })
  userId?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@ObjectType()
export class Event {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  date: Date;

  @Field()
  createdAt: Date;

  @Field(() => [Ticket], { nullable: true })
  tickets?: Ticket[];
}

@InputType()
export class CreateEventInput {
  @Field()
  name: string;

  @Field()
  date: string; // ISO string
}
