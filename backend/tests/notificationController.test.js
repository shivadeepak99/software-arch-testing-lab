/**
 * Unit Tests for Notification Controller
 * Testing all controller methods and business logic
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as notificationController from '../controllers/notificationController.js';

// Mock response object
const mockResponse = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Notification Controller - Unit Tests', () => {
  
  beforeEach(() => {
    // Reset database before each test
    notificationController.resetDatabase();
    vi.clearAllMocks();
  });

  describe('getNotifications', () => {
    it('should return empty array when no notifications exist', () => {
      const req = { query: {} };
      const res = mockResponse();

      notificationController.getNotifications(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 0,
        data: []
      });
    });

    it('should filter notifications by userId', async () => {
      // First create some notifications
      const req1 = {
        body: {
          userId: 'user123',
          type: 'appointment_reminder',
          channel: 'email',
          message: 'Appointment tomorrow',
          metadata: {}
        }
      };
      const res1 = mockResponse();
      await notificationController.sendNotification(req1, res1);

      const req2 = {
        body: {
          userId: 'user456',
          type: 'prescription_ready',
          channel: 'sms',
          message: 'Prescription ready',
          metadata: {}
        }
      };
      const res2 = mockResponse();
      await notificationController.sendNotification(req2, res2);

      // Now filter by userId
      const req3 = { query: { userId: 'user123' } };
      const res3 = mockResponse();
      notificationController.getNotifications(req3, res3);

      expect(res3.status).toHaveBeenCalledWith(200);
      const jsonCall = res3.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.count).toBe(1);
      expect(jsonCall.data[0].userId).toBe('user123');
    });

    it('should filter notifications by status', async () => {
      // Create a notification
      const req1 = {
        body: {
          userId: 'user789',
          type: 'payment_success',
          channel: 'push',
          message: 'Payment received',
          metadata: {}
        }
      };
      const res1 = mockResponse();
      await notificationController.sendNotification(req1, res1);

      // Filter by unread status
      const req2 = { query: { status: 'unread' } };
      const res2 = mockResponse();
      notificationController.getNotifications(req2, res2);

      expect(res2.status).toHaveBeenCalledWith(200);
      const jsonCall = res2.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.count).toBe(1);
      expect(jsonCall.data[0].status).toBe('unread');
    });
  });

  describe('getNotificationById', () => {
    it('should return 404 when notification not found', () => {
      const req = { params: { id: 'nonexistent-id' } };
      const res = mockResponse();

      notificationController.getNotificationById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Notification not found'
      });
    });

    it('should return notification when found', async () => {
      // Create a notification first
      const req1 = {
        body: {
          userId: 'user111',
          type: 'test',
          channel: 'email',
          message: 'Test notification',
          metadata: {}
        }
      };
      const res1 = mockResponse();
      await notificationController.sendNotification(req1, res1);

      const createdNotification = res1.json.mock.calls[0][0].data;

      // Now fetch it by ID
      const req2 = { params: { id: createdNotification.id } };
      const res2 = mockResponse();
      notificationController.getNotificationById(req2, res2);

      expect(res2.status).toHaveBeenCalledWith(200);
      const jsonCall = res2.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.data.id).toBe(createdNotification.id);
    });
  });

  describe('sendNotification', () => {
    it('should return 400 when required fields are missing', async () => {
      const req = {
        body: {
          userId: 'user123'
          // Missing type, channel, message
        }
      };
      const res = mockResponse();

      await notificationController.sendNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Missing required fields: userId, type, channel, message'
      });
    });

    it('should return 400 for invalid channel', async () => {
      const req = {
        body: {
          userId: 'user123',
          type: 'test',
          channel: 'invalid_channel',
          message: 'Test'
        }
      };
      const res = mockResponse();

      await notificationController.sendNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      const jsonCall = res.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(false);
      expect(jsonCall.error).toContain('Invalid channel');
    });

    it('should successfully send email notification', async () => {
      const req = {
        body: {
          userId: 'patient123',
          type: 'appointment_reminder',
          channel: 'email',
          message: 'Your appointment with Dr. Smith is tomorrow at 10 AM',
          metadata: { email: 'patient@example.com' }
        }
      };
      const res = mockResponse();

      await notificationController.sendNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      const jsonCall = res.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.message).toContain('successfully');
      expect(jsonCall.data.userId).toBe('patient123');
      expect(jsonCall.data.type).toBe('appointment_reminder');
      expect(jsonCall.data.channel).toBe('email');
      expect(jsonCall.data.status).toBe('unread');
      expect(jsonCall.data.deliveryStatus).toBe('sent');
    });

    it('should successfully send SMS notification', async () => {
      const req = {
        body: {
          userId: 'patient456',
          type: 'prescription_ready',
          channel: 'sms',
          message: 'Your prescription is ready for pickup',
          metadata: { phoneNumber: '+1234567890' }
        }
      };
      const res = mockResponse();

      await notificationController.sendNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      const jsonCall = res.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.data.channel).toBe('sms');
    });

    it('should successfully send push notification', async () => {
      const req = {
        body: {
          userId: 'patient789',
          type: 'payment_success',
          channel: 'push',
          message: 'Payment of $50 received',
          metadata: { deviceToken: 'device-token-123' }
        }
      };
      const res = mockResponse();

      await notificationController.sendNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      const jsonCall = res.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.data.channel).toBe('push');
    });
  });

  describe('markAsRead', () => {
    it('should return 404 when notification not found', () => {
      const req = { params: { id: 'nonexistent' } };
      const res = mockResponse();

      notificationController.markAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should mark notification as read', async () => {
      // Create notification
      const req1 = {
        body: {
          userId: 'user555',
          type: 'test',
          channel: 'email',
          message: 'Test',
          metadata: {}
        }
      };
      const res1 = mockResponse();
      await notificationController.sendNotification(req1, res1);
      const notificationId = res1.json.mock.calls[0][0].data.id;

      // Mark as read
      const req2 = { params: { id: notificationId } };
      const res2 = mockResponse();
      notificationController.markAsRead(req2, res2);

      expect(res2.status).toHaveBeenCalledWith(200);
      const jsonCall = res2.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);
      expect(jsonCall.data.status).toBe('read');
      expect(jsonCall.data.readAt).toBeDefined();
    });
  });

  describe('deleteNotification', () => {
    it('should return 404 when notification not found', () => {
      const req = { params: { id: 'nonexistent' } };
      const res = mockResponse();

      notificationController.deleteNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should delete notification successfully', async () => {
      // Create notification
      const req1 = {
        body: {
          userId: 'user666',
          type: 'test',
          channel: 'email',
          message: 'Test',
          metadata: {}
        }
      };
      const res1 = mockResponse();
      await notificationController.sendNotification(req1, res1);
      const notificationId = res1.json.mock.calls[0][0].data.id;

      // Delete notification
      const req2 = { params: { id: notificationId } };
      const res2 = mockResponse();
      notificationController.deleteNotification(req2, res2);

      expect(res2.status).toHaveBeenCalledWith(200);
      const jsonCall = res2.json.mock.calls[0][0];
      expect(jsonCall.success).toBe(true);

      // Verify it's deleted
      const req3 = { params: { id: notificationId } };
      const res3 = mockResponse();
      notificationController.getNotificationById(req3, res3);
      expect(res3.status).toHaveBeenCalledWith(404);
    });
  });
});
