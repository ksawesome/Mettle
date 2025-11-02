/**
 * Simple unit test for Auth Service
 * Tests the business logic layer without HTTP layer
 */

import 'reflect-metadata';
import { AuthService } from '../auth.service';
import { ApiError } from '../../../core';

// Mock the AuthRepository
const mockRepo = {
  findByEmail: jest.fn(),
  emailExists: jest.fn(),
  createUser: jest.fn(),
  findUserById: jest.fn(),
} as any;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    // Create service with mocked repository
    authService = new AuthService(mockRepo);
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should throw ApiError if user not found', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'test@example.com',
          password: 'password',
        })
      ).rejects.toThrow(ApiError);
    });

    it('should throw ApiError if password is invalid', async () => {
      mockRepo.findByEmail.mockResolvedValue({
        _id: '123',
        email: 'test@example.com',
        password: '$2b$10$invalidhash',
        designation: 'student',
      });

      await expect(
        authService.login({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
      ).rejects.toThrow(ApiError);
    });
  });

  describe('signup', () => {
    it('should throw ApiError if email already exists', async () => {
      mockRepo.emailExists.mockResolvedValue(true);

      await expect(
        authService.signup({
          name: 'Test User',
          email: 'existing@example.com',
          password: 'password',
          designation: 'student',
        })
      ).rejects.toThrow(ApiError);
    });

    it('should create user if email does not exist', async () => {
      mockRepo.emailExists.mockResolvedValue(false);
      mockRepo.createUser.mockResolvedValue({
        _id: '123',
        name: 'Test User',
        email: 'new@example.com',
        designation: 'student',
      });

      const result = await authService.signup({
        name: 'Test User',
        email: 'new@example.com',
        password: 'password123',
        designation: 'student',
      });

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('userId');
      expect(result.designation).toBe('student');
      expect(mockRepo.createUser).toHaveBeenCalled();
    });
  });
});
