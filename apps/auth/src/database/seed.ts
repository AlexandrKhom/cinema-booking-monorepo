import { AppDataSource } from './data-source';
import { User } from '../domain/entities/user.entity';
import * as bcrypt from 'bcrypt';

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connection initialized');

    const userRepository = AppDataSource.getRepository(User);

    // Check if users already exist
    const existingUsers = await userRepository.count();
    if (existingUsers > 0) {
      console.log('Users already exist, skipping seed');
      return;
    }

    // Create test users
    const users = [
      {
        email: 'admin@cinema.com',
        passwordHash: await bcrypt.hash('admin123', 10),
      },
      {
        email: 'user@cinema.com',
        passwordHash: await bcrypt.hash('user123', 10),
      },
    ];

    for (const userData of users) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
      console.log(`Created user: ${user.email}`);
    }

    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

seed();
