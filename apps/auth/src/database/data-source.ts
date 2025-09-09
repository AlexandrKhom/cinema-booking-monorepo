import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../domain/entities/user.entity';
import { join } from 'path';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USERNAME || 'cinema_user',
  password: process.env.POSTGRES_PASSWORD || 'cinema_password',
  database: process.env.POSTGRES_DATABASE || 'cinema_db',
  entities: [User],
  migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
  synchronize: false,
  logging: true,
});

