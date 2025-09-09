import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  // CORS
  app.enableCors();

  // HTTP server
  const httpPort = configService.get('AUTH_SERVICE_PORT', 3001);
  await app.listen(httpPort);
  console.log(`Auth service HTTP server running on port ${httpPort}`);

  // gRPC server
  const grpcPort = configService.get('GRPC_AUTH_PORT', 50051);
  const grpcOptions: MicroserviceOptions = {
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(__dirname, '../../../libs/shared/proto/auth.proto'),
      url: `0.0.0.0:${grpcPort}`,
    },
  };

  app.connectMicroservice(grpcOptions);
  await app.startAllMicroservices();
  console.log(`Auth service gRPC server running on port ${grpcPort}`);
}

bootstrap();
