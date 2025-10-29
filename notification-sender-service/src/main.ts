import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Transport } from "@nestjs/microservices";
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function bootstrap() {
  // Debug: Log the Kafka broker URL to verify it's loaded correctly
  console.log('Kafka Broker URL:', process.env.KAFKA_BROKER_URL);
  console.log('Kafka Group ID:', process.env.KAFKA_GROUP_ID);

  const app = await NestFactory.create(AppModule);

  // Make sure the broker URL is actually being used
  const kafkaBrokerUrl = process.env.KAFKA_BROKER_URL || 'localhost:9092';

  app.connectMicroservice({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [kafkaBrokerUrl], // Make sure this is using the env variable
        clientId: 'notification-service', // Add a clientId for better debugging
      },
      consumer: {
        groupId: process.env.KAFKA_GROUP_ID || 'manager',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.NODE_PORT || 6000);

  console.log(`Application is running on port ${process.env.NODE_PORT || 6000}`);
}

bootstrap().catch(err => {
  console.error('Error starting application:', err);
  process.exit(1);
});