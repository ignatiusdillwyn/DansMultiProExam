import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      console.log('✅ Prisma connected to database');
    } catch (error) {
      console.error('❌ Failed to connect to database:', error);
      
      // Fallback: coba reconnect setelah delay
      setTimeout(() => {
        this.$connect().catch(e => {
          console.error('❌ Reconnection failed:', e);
        });
      }, 5000);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}