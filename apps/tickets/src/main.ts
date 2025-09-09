import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  app.enableCors();

  const graphqlModule = GraphQLModule.forRoot<ApolloDriverConfig>({
    driver: ApolloDriver,
    autoSchemaFile: join(process.cwd(), 'apps/tickets/src/schema.gql'),
    sortSchema: true,
    playground: true,
    introspection: true,
  });

  await app.init();

  const port = configService.get('TICKETS_SERVICE_PORT', 3002);
  await app.listen(port);
  console.log(`Tickets service running on port ${port}`);
  console.log(`GraphQL Playground available at http://localhost:${port}/graphql`);
}

bootstrap();
