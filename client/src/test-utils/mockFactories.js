/**
 * Mock Factories for Client Testing
 *
 * Factory functions to create mock data objects for testing
 */

/**
 * Creates a mock user object
 */
export const createMockUser = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  designation: 'student',
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

/**
 * Creates a mock session object
 */
export const createMockSession = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439012',
  sessionName: 'Test Session',
  creator: '507f1f77bcf86cd799439011',
  problem: '507f1f77bcf86cd799439013',
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

/**
 * Creates a mock session details object
 */
export const createMockSessionDetails = (overrides = {}) => ({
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
  ...overrides,
});

/**
 * Creates a mock question object
 */
export const createMockQuestion = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439013',
  question: 'Test Question',
  level: 'medium',
  tags: ['arrays', 'sorting'],
  subQuestions: [],
  ...overrides,
});

/**
 * Creates a mock subquestion object
 */
export const createMockSubQuestion = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439016',
  question: 'Test Sub-Question',
  topic: 'Arrays',
  examples: [],
  ...overrides,
});

/**
 * Creates a mock API response
 */
export const createMockResponse = (data, overrides = {}) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: {},
  ...overrides,
});

/**
 * Creates a mock API error response
 */
export const createMockErrorResponse = (message = 'Error', status = 500, overrides = {}) => ({
  response: {
    data: { message },
    status,
    statusText: 'Error',
    headers: {},
    config: {},
  },
  message,
  ...overrides,
});

/**
 * Creates a mock socket event
 */
export const createMockSocketEvent = (eventName, data = {}) => ({
  eventName,
  data,
  timestamp: new Date().toISOString(),
});
