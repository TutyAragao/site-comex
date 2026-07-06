import { Test } from '@nestjs/testing';

import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  async function createController(databaseUp: boolean, redisUp: boolean) {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { isHealthy: jest.fn().mockResolvedValue(databaseUp) } },
        { provide: RedisService, useValue: { isHealthy: jest.fn().mockResolvedValue(redisUp) } },
      ],
    }).compile();

    return moduleRef.get(HealthController);
  }

  it('retorna ok quando todos os serviços estão saudáveis', async () => {
    const controller = await createController(true, true);
    const result = await controller.check();

    expect(result.status).toBe('ok');
    expect(result.services).toEqual({ database: 'up', redis: 'up' });
  });

  it('retorna degraded quando apenas parte dos serviços responde', async () => {
    const controller = await createController(true, false);
    const result = await controller.check();

    expect(result.status).toBe('degraded');
    expect(result.services.redis).toBe('down');
  });

  it('retorna down quando nenhum serviço responde', async () => {
    const controller = await createController(false, false);
    const result = await controller.check();

    expect(result.status).toBe('down');
  });
});
