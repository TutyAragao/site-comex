import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { type HealthStatus } from '@wca/types';

import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check da API e de suas dependências (PostgreSQL, Redis)' })
  @ApiOkResponse({ description: 'Estado atual dos serviços' })
  async check(): Promise<HealthStatus> {
    const [database, redis] = await Promise.all([
      this.prisma.isHealthy(),
      this.redis.isHealthy(),
    ]);

    const allUp = database && redis;
    const anyUp = database || redis;

    return {
      status: allUp ? 'ok' : anyUp ? 'degraded' : 'down',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      services: {
        database: database ? 'up' : 'down',
        redis: redis ? 'up' : 'down',
      },
    };
  }
}
