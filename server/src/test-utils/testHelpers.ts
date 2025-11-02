/**
 * Test Helper Functions
 *
 * Utility functions to make testing easier and more consistent
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

/**
 * Setup MongoDB Memory Server for tests
 */
export const setupTestDB = async (): Promise<MongoMemoryServer> => {
  const mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  await mongoose.connect(mongoUri);

  return mongoServer;
};

/**
 * Cleanup MongoDB Memory Server after tests
 */
export const teardownTestDB = async (mongoServer: MongoMemoryServer): Promise<void> => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
};

/**
 * Clear all collections in the test database
 */
export const clearTestDB = async (): Promise<void> => {
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
};

/**
 * Wait for a condition to be true (useful for async tests)
 */
export const waitFor = async (
  condition: () => boolean | Promise<boolean>,
  timeout = 5000,
  interval = 100
): Promise<void> => {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }

  throw new Error(`Timeout waiting for condition after ${timeout}ms`);
};

/**
 * Sleep for a specified number of milliseconds
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Generate a random valid MongoDB ObjectId string
 */
export const randomObjectId = (): string => {
  return new mongoose.Types.ObjectId().toString();
};

/**
 * Assert that a function throws a specific error
 */
export const expectToThrow = async (
  fn: () => Promise<any>,
  errorMessage?: string
): Promise<void> => {
  try {
    await fn();
    throw new Error('Expected function to throw but it did not');
  } catch (error: any) {
    if (errorMessage && !error.message.includes(errorMessage)) {
      throw new Error(
        `Expected error message to include "${errorMessage}" but got "${error.message}"`
      );
    }
  }
};

/**
 * Create a mock socket.io socket object
 */
export const createMockSocket = (overrides?: any) => ({
  id: 'test-socket-id',
  join: jest.fn(),
  leave: jest.fn(),
  emit: jest.fn(),
  on: jest.fn(),
  off: jest.fn(),
  disconnect: jest.fn(),
  handshake: {
    auth: {},
    query: {},
  },
  ...overrides,
});

/**
 * Create a mock socket.io server object
 */
export const createMockSocketServer = () => ({
  to: jest.fn().mockReturnThis(),
  in: jest.fn().mockReturnThis(),
  emit: jest.fn(),
  on: jest.fn(),
  sockets: {
    sockets: new Map(),
  },
});
