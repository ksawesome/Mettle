/**
 * Mock Zustand Stores for Testing
 *
 * Provides utilities to create and reset mock stores during tests
 */

import { act } from '@testing-library/react';
import { useAuthStore } from '../shared/store/authStore';
import { useSessionStore } from '../shared/store/sessionStore';
import { useUIStore } from '../shared/store/uiStore';

/**
 * Creates a mock authenticated user state
 */
export const createMockAuthState = (overrides = {}) => ({
  isAuthenticated: true,
  token: 'mock-jwt-token',
  userId: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  designation: 'student',
  role: 'driver',
  ...overrides,
});

/**
 * Creates a mock session state
 */
export const createMockSessionState = (overrides = {}) => ({
  sessionId: '507f1f77bcf86cd799439012',
  sessionName: 'Test Session',
  creator: '507f1f77bcf86cd799439011',
  problem: '507f1f77bcf86cd799439013',
  partnerInfo: {
    userId: '507f1f77bcf86cd799439015',
    email: 'partner@example.com',
    role: 'navigator',
    online: true,
  },
  ...overrides,
});

/**
 * Resets all Zustand stores to their initial state
 * Call this in beforeEach or afterEach to ensure test isolation
 */
export const resetStores = () => {
  act(() => {
    // Reset auth store
    useAuthStore.setState({
      isAuthenticated: false,
      token: null,
      userId: null,
      email: null,
      designation: null,
      role: null,
    });

    // Reset session store
    useSessionStore.setState({
      sessionId: null,
      sessionName: null,
      creator: null,
      problem: null,
      partnerInfo: null,
    });

    // Reset UI store
    useUIStore.setState({
      popup: {
        show: false,
        message: '',
        type: 'info',
      },
      loading: false,
    });
  });
};

/**
 * Sets up a mock authenticated user in the auth store
 */
export const setupMockAuth = (authState = {}) => {
  act(() => {
    useAuthStore.setState(createMockAuthState(authState));
  });
};

/**
 * Sets up a mock session in the session store
 */
export const setupMockSession = (sessionState = {}) => {
  act(() => {
    useSessionStore.setState(createMockSessionState(sessionState));
  });
};

/**
 * Gets the current state of the auth store (for assertions)
 */
export const getAuthState = () => useAuthStore.getState();

/**
 * Gets the current state of the session store (for assertions)
 */
export const getSessionState = () => useSessionStore.getState();

/**
 * Gets the current state of the UI store (for assertions)
 */
export const getUIState = () => useUIStore.getState();
