import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { GrpcAdapter } from '../infrastructure/adapters/grpc.adapter';

describe('Tickets (e2e)', () => {
  let app: INestApplication;
  let grpcAdapter: jest.Mocked<GrpcAdapter>;

  beforeAll(async () => {
    const mockGrpcAdapter = {
      validateToken: jest.fn(),
      getUserById: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GrpcAdapter)
      .useValue(mockGrpcAdapter)
      .compile();

    app = moduleFixture.createNestApplication();
    grpcAdapter = moduleFixture.get(GrpcAdapter);

    // Mock gRPC validation to always return valid user
    grpcAdapter.validateToken.mockResolvedValue({
      userId: 'test-user-id',
      email: 'test@example.com',
    });

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GraphQL', () => {
    it('should query events', () => {
      const query = `
        query {
          events {
            id
            name
            date
            createdAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.events).toBeDefined();
          expect(Array.isArray(res.body.data.events)).toBe(true);
        });
    });

    it('should query tickets by eventId', () => {
      const query = `
        query {
          tickets(eventId: "test-event-id") {
            id
            eventId
            seat
            status
            createdAt
            updatedAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.tickets).toBeDefined();
          expect(Array.isArray(res.body.data.tickets)).toBe(true);
        });
    });

    it('should query single event by id', () => {
      const query = `
        query {
          event(id: "test-event-id") {
            id
            name
            date
            createdAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.event).toBeDefined();
        });
    });

    it('should create event', () => {
      const mutation = `
        mutation {
          createEvent(input: {
            name: "Test Movie"
            date: "2024-12-31T20:00:00Z"
          }) {
            id
            name
            date
            createdAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: mutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.createEvent).toBeDefined();
          expect(res.body.data.createEvent.name).toBe('Test Movie');
        });
    });

    it('should reserve ticket with valid token', () => {
      const mutation = `
        mutation {
          reserveTicket(eventId: "test-event-id", seat: 1) {
            id
            eventId
            seat
            status
            userId
            createdAt
            updatedAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .set('Authorization', 'Bearer valid-token')
        .send({ query: mutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.reserveTicket).toBeDefined();
          expect(res.body.data.reserveTicket.status).toBe('RESERVED');
        });
    });

    it('should reject reservation without token', () => {
      const mutation = `
        mutation {
          reserveTicket(eventId: "test-event-id", seat: 1) {
            id
            eventId
            seat
            status
            userId
            createdAt
            updatedAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .send({ query: mutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors[0].message).toContain('Unauthorized');
        });
    });

    it('should reject reservation with invalid token', () => {
      grpcAdapter.validateToken.mockResolvedValueOnce(null);

      const mutation = `
        mutation {
          reserveTicket(eventId: "test-event-id", seat: 1) {
            id
            eventId
            seat
            status
            userId
            createdAt
            updatedAt
          }
        }
      `;

      return request(app.getHttpServer())
        .post('/graphql')
        .set('Authorization', 'Bearer invalid-token')
        .send({ query: mutation })
        .expect(200)
        .expect((res) => {
          expect(res.body.errors).toBeDefined();
          expect(res.body.errors[0].message).toContain('Unauthorized');
        });
    });
  });
});
