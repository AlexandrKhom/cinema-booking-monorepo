import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Event } from '../domain/entities/event.entity';
import { Ticket } from '../domain/entities/ticket.entity';
import { join } from 'path';

config();

export const TicketsDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USERNAME || 'cinema_user',
  password: process.env.POSTGRES_PASSWORD || 'cinema_password',
  database: process.env.POSTGRES_DATABASE || 'cinema_db',
  entities: [Event, Ticket],
   // КЛЮЧЕВОЕ: заменяем обратные слэши на прямые, чтобы glob сработал в Windows
   migrations: [join(__dirname, 'migrations', '*{.ts,.js}').replace(/\\/g, '/')],
   // необязательно, но явно фиксируем имя таблицы миграций (общую с auth)
   migrationsTableName: 'migrations',
  synchronize: false,
  logging: true,
});

