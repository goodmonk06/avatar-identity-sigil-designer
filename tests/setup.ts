import { beforeAll, afterAll } from 'vitest';

beforeAll(async () => {
  // Setup test environment
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL =
    'postgresql://testuser:testpass@localhost:5432/test_sigildb?schema=public';
});

afterAll(async () => {
  // Cleanup
});
