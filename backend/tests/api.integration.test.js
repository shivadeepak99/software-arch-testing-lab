/**
 * API Integration Tests for Notification System
 * Testing the complete API endpoints with Supertest
 */

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import * as notificationController from '../controllers/notificationController.js';

describe('Notification API - Integration Tests', () => {
  
  beforeEach(() => {
    // Reset database before each test
    notificationController.resetDatabase();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('alive');
      expect(response.body.message).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('POST /api/notifications/send', () => {
    it('should send an email notification', async () => {
      const notificationData = {
        userId: 'patient001',
        type: 'appointment_reminder',
        channel: 'email',
        message: 'Your appointment with Dr. John is scheduled for tomorrow at 2 PM',
        metadata: {
          email: 'patient001@example.com',
          doctorName: 'Dr. John',
          appointmentTime: '2025-11-12T14:00:00Z'
        }
      };

      const response = await request(app)
        .post('/api/notifications/send')
        .send(notificationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.userId).toBe('patient001');
      expect(response.body.data.type).toBe('appointment_reminder');
      expect(response.body.data.channel).toBe('email');
      expect(response.body.data.status).toBe('unread');
      expect(response.body.data.deliveryStatus).toBe('sent');
      expect(response.body.data.id).toBeDefined();
    });

    it('should send an SMS notification', async () => {
      const notificationData = {
        userId: 'patient002',
        type: 'prescription_ready',
        channel: 'sms',
        message: 'Your prescription is ready for pickup at Pharmacy A',
        metadata: {
          phoneNumber: '+1234567890',
          pharmacyName: 'Pharmacy A'
        }
      };

      const response = await request(app)
        .post('/api/notifications/send')
        .send(notificationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.channel).toBe('sms');
      expect(response.body.data.deliveryStatus).toBe('sent');
    });

    it('should send a push notification', async () => {
      const notificationData = {
        userId: 'patient003',
        type: 'payment_success',
        channel: 'push',
        message: 'Payment of $75 received successfully',
        metadata: {
          deviceToken: 'device-abc-123',
          amount: 75,
          paymentMethod: 'Credit Card'
        }
      };

      const response = await request(app)
        .post('/api/notifications/send')
        .send(notificationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.channel).toBe('push');
    });

    it('should return 400 for missing required fields', async () => {
      const invalidData = {
        userId: 'patient004'
        // Missing type, channel, message
      };

      const response = await request(app)
        .post('/api/notifications/send')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should return 400 for invalid channel', async () => {
      const invalidData = {
        userId: 'patient005',
        type: 'test',
        channel: 'telegram', // Invalid channel
        message: 'Test message'
      };

      const response = await request(app)
        .post('/api/notifications/send')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid channel');
    });
  });

  describe('GET /api/notifications', () => {
    it('should return empty array when no notifications exist', async () => {
      const response = await request(app)
        .get('/api/notifications')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(0);
      expect(response.body.data).toEqual([]);
    });

    it('should return all notifications for a user', async () => {
      // Create multiple notifications
      await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient100',
          type: 'appointment_reminder',
          channel: 'email',
          message: 'Appointment reminder 1',
          metadata: {}
        });

      await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient100',
          type: 'prescription_ready',
          channel: 'sms',
          message: 'Prescription ready',
          metadata: {}
        });

      await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient200',
          type: 'payment_success',
          channel: 'push',
          message: 'Payment received',
          metadata: {}
        });

      // Get notifications for patient100
      const response = await request(app)
        .get('/api/notifications?userId=patient100')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data.every(n => n.userId === 'patient100')).toBe(true);
    });

    it('should filter notifications by status', async () => {
      // Create notification
      const createResponse = await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient300',
          type: 'test',
          channel: 'email',
          message: 'Test',
          metadata: {}
        });

      const notificationId = createResponse.body.data.id;

      // Mark as read
      await request(app)
        .put(`/api/notifications/${notificationId}/read`)
        .expect(200);

      // Filter by read status
      const response = await request(app)
        .get('/api/notifications?status=read')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every(n => n.status === 'read')).toBe(true);
    });
  });

  describe('GET /api/notifications/:id', () => {
    it('should return 404 for non-existent notification', async () => {
      const response = await request(app)
        .get('/api/notifications/nonexistent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return notification by ID', async () => {
      // Create notification
      const createResponse = await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient400',
          type: 'appointment_reminder',
          channel: 'email',
          message: 'Appointment tomorrow',
          metadata: {}
        });

      const notificationId = createResponse.body.data.id;

      // Get by ID
      const response = await request(app)
        .get(`/api/notifications/${notificationId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(notificationId);
      expect(response.body.data.userId).toBe('patient400');
    });
  });

  describe('PUT /api/notifications/:id/read', () => {
    it('should return 404 for non-existent notification', async () => {
      const response = await request(app)
        .put('/api/notifications/nonexistent-id/read')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should mark notification as read', async () => {
      // Create notification
      const createResponse = await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient500',
          type: 'test',
          channel: 'email',
          message: 'Test',
          metadata: {}
        });

      const notificationId = createResponse.body.data.id;

      // Mark as read
      const response = await request(app)
        .put(`/api/notifications/${notificationId}/read`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('read');
      expect(response.body.data.readAt).toBeDefined();
    });
  });

  describe('DELETE /api/notifications/:id', () => {
    it('should return 404 for non-existent notification', async () => {
      const response = await request(app)
        .delete('/api/notifications/nonexistent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should delete notification', async () => {
      // Create notification
      const createResponse = await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient600',
          type: 'test',
          channel: 'email',
          message: 'Test',
          metadata: {}
        });

      const notificationId = createResponse.body.data.id;

      // Delete notification
      const deleteResponse = await request(app)
        .delete(`/api/notifications/${notificationId}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);

      // Verify it's deleted
      await request(app)
        .get(`/api/notifications/${notificationId}`)
        .expect(404);
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown-route')
        .expect(404);

      expect(response.body.error).toContain('not found');
    });
  });

  describe('Complete Notification Flow', () => {
    it('should handle complete notification lifecycle', async () => {
      // Step 1: Send notification
      const sendResponse = await request(app)
        .post('/api/notifications/send')
        .send({
          userId: 'patient700',
          type: 'appointment_reminder',
          channel: 'email',
          message: 'Complete flow test',
          metadata: { email: 'patient700@example.com' }
        })
        .expect(201);

      const notificationId = sendResponse.body.data.id;
      expect(sendResponse.body.data.status).toBe('unread');

      // Step 2: Get notification by ID
      const getResponse = await request(app)
        .get(`/api/notifications/${notificationId}`)
        .expect(200);

      expect(getResponse.body.data.id).toBe(notificationId);

      // Step 3: Mark as read
      const readResponse = await request(app)
        .put(`/api/notifications/${notificationId}/read`)
        .expect(200);

      expect(readResponse.body.data.status).toBe('read');

      // Step 4: Delete notification
      await request(app)
        .delete(`/api/notifications/${notificationId}`)
        .expect(200);

      // Step 5: Verify deletion
      await request(app)
        .get(`/api/notifications/${notificationId}`)
        .expect(404);
    });
  });
});
