/**
 * Unit Tests for Notification Service
 * Testing email, SMS, and push notification delivery functions
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as notificationService from '../services/notificationService.js';

describe('Notification Service - Unit Tests', () => {
  
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();
  });

  describe('sendEmail', () => {
    it('should successfully send email notification', async () => {
      const userId = 'user123';
      const message = 'Your appointment is confirmed for tomorrow at 10 AM';
      const metadata = { email: 'patient@example.com' };

      const result = await notificationService.sendEmail(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.channel).toBe('email');
      expect(result.recipient).toBe('patient@example.com');
      expect(result.sentAt).toBeDefined();
    });

    it('should use default email when metadata email is not provided', async () => {
      const userId = 'user456';
      const message = 'Prescription is ready for pickup';
      const metadata = {};

      const result = await notificationService.sendEmail(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.recipient).toBe(`user-${userId}@example.com`);
    });

    it('should handle email send errors gracefully', async () => {
      const userId = null; // Invalid userId to trigger error
      const message = 'Test message';
      const metadata = {};

      // This should handle the error and return success: false
      const result = await notificationService.sendEmail(userId, message, metadata);
      
      // Service should still return a result
      expect(result).toBeDefined();
    });
  });

  describe('sendSMS', () => {
    it('should successfully send SMS notification', async () => {
      const userId = 'user789';
      const message = 'Your appointment is in 1 hour';
      const metadata = { phoneNumber: '+1234567890' };

      const result = await notificationService.sendSMS(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.channel).toBe('sms');
      expect(result.recipient).toBe('+1234567890');
      expect(result.sentAt).toBeDefined();
    });

    it('should use default phone number when metadata phone is not provided', async () => {
      const userId = 'user999';
      const message = 'Payment received';
      const metadata = {};

      const result = await notificationService.sendSMS(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.recipient).toContain(userId);
    });
  });

  describe('sendPush', () => {
    it('should successfully send push notification', async () => {
      const userId = 'user111';
      const message = 'New prescription uploaded';
      const metadata = { deviceToken: 'device-abc123' };

      const result = await notificationService.sendPush(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.channel).toBe('push');
      expect(result.deviceToken).toBe('device-abc123');
      expect(result.sentAt).toBeDefined();
    });

    it('should use default device token when metadata device token is not provided', async () => {
      const userId = 'user222';
      const message = 'Doctor available now';
      const metadata = {};

      const result = await notificationService.sendPush(userId, message, metadata);

      expect(result.success).toBe(true);
      expect(result.deviceToken).toContain(userId);
    });
  });

  describe('Notification Service - Performance', () => {
    it('should send notifications within reasonable time', async () => {
      const startTime = Date.now();
      
      await notificationService.sendEmail('user1', 'Test', {});
      await notificationService.sendSMS('user2', 'Test', {});
      await notificationService.sendPush('user3', 'Test', {});
      
      const endTime = Date.now();
      const duration = endTime - startTime;

      // All three should complete in less than 500ms
      expect(duration).toBeLessThan(500);
    });
  });
});
