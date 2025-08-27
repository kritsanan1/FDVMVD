import { createClient } from 'redis';
import { logger } from '../utils/logger';

const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  retry_delay_on_failure: 100,
  max_attempts: 3,
});

client.on('error', (err) => {
  logger.error('Redis Client Error:', err);
});

client.on('connect', () => {
  logger.info('Redis Client Connected');
});

export const connectRedis = async (): Promise<void> => {
  try {
    await client.connect();
    logger.info('Redis connected successfully');
  } catch (error) {
    logger.error('Redis connection failed:', error);
    throw error;
  }
};

export class RedisService {
  async get(key: string): Promise<string | null> {
    try {
      return await client.get(key);
    } catch (error) {
      logger.error('Redis GET error:', error);
      return null;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await client.setEx(key, ttl, value);
      } else {
        await client.set(key, value);
      }
    } catch (error) {
      logger.error('Redis SET error:', error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await client.del(key);
    } catch (error) {
      logger.error('Redis DELETE error:', error);
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis EXISTS error:', error);
      return false;
    }
  }
}

export default client;