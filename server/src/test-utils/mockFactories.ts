/**
 * Mock Factories for Testing
 *
 * Provides reusable mock objects and factory functions for repositories,
 * services, and data models used in unit tests.
 */

import { IUser } from '../types/models/user';
import { ISession } from '../types/models/session';
import { ISessionDetails } from '../types/models/sessionDetails';
import { IQuestion } from '../types/models/question';

/**
 * Creates a mock AuthRepository with jest functions
 */
export const createMockAuthRepository = () => ({
  findByEmail: jest.fn(),
  emailExists: jest.fn(),
  createUser: jest.fn(),
  findUserById: jest.fn(),
});

/**
 * Creates a mock SessionRepository with jest functions
 */
export const createMockSessionRepository = () => ({
  createSession: jest.fn(),
  findSessionById: jest.fn(),
  findSessionByName: jest.fn(),
  updateSession: jest.fn(),
  deleteSession: jest.fn(),
  findSessionsByCreator: jest.fn(),
});

/**
 * Creates a mock SessionDetailsRepository with jest functions
 */
export const createMockSessionDetailsRepository = () => ({
  createSessionDetails: jest.fn(),
  findBySessionId: jest.fn(),
  updateSessionDetails: jest.fn(),
  deleteBySessionId: jest.fn(),
  addUserToSession: jest.fn(),
  removeUserFromSession: jest.fn(),
});

/**
 * Creates a mock QuestionRepository with jest functions
 */
export const createMockQuestionRepository = () => ({
  findById: jest.fn(),
  findAll: jest.fn(),
  createQuestion: jest.fn(),
  updateQuestion: jest.fn(),
  deleteQuestion: jest.fn(),
});

/**
 * Creates a mock AnswerRepository with jest functions
 */
export const createMockAnswerRepository = () => ({
  createAnswer: jest.fn(),
  findBySessionId: jest.fn(),
  findByQuestionId: jest.fn(),
  updateAnswer: jest.fn(),
});

/**
 * Factory function to create a mock User object
 */
export const createMockUser = (overrides?: Partial<IUser>): IUser => ({
  _id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  password: '$2b$10$hashedpassword',
  designation: 'student',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

/**
 * Factory function to create a mock Session object
 */
export const createMockSession = (overrides?: Partial<ISession>): ISession => ({
  _id: '507f1f77bcf86cd799439012',
  sessionName: 'Test Session',
  creator: '507f1f77bcf86cd799439011',
  problem: '507f1f77bcf86cd799439013',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

/**
 * Factory function to create a mock SessionDetails object
 */
export const createMockSessionDetails = (
  overrides?: Partial<ISessionDetails>
): ISessionDetails => ({
  _id: '507f1f77bcf86cd799439014',
  sessionId: '507f1f77bcf86cd799439012',
  userOne: {
    userId: '507f1f77bcf86cd799439011',
    role: 'driver',
    online: true,
    socketId: 'socket-123',
  },
  userTwo: {
    userId: '507f1f77bcf86cd799439015',
    role: 'navigator',
    online: false,
    socketId: null,
  },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

/**
 * Factory function to create a mock Question object
 */
export const createMockQuestion = (overrides?: Partial<IQuestion>): IQuestion => ({
  _id: '507f1f77bcf86cd799439013',
  question: 'Test Question',
  level: 'medium',
  tags: ['arrays', 'sorting'],
  subQuestions: [],
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

/**
 * Creates a mock JWT token for testing
 */
export const createMockJWT = (payload: {
  userId: string;
  email: string;
  designation: string;
}): string => {
  // This is a mock token - not a real JWT
  // In real tests, you'd use the actual JWT library
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64');
  return `mock.${base64Payload}.signature`;
};

/**
 * Creates mock Express request object
 */
export const createMockRequest = (overrides?: any) => ({
  body: {},
  params: {},
  query: {},
  headers: {},
  user: undefined,
  ...overrides,
});

/**
 * Creates mock Express response object with jest functions
 */
export const createMockResponse = () => {
  const res: any = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
  };
  return res;
};

/**
 * Creates mock Express next function
 */
export const createMockNext = () => jest.fn();
