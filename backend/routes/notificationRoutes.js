/**
 * Notification Routes
 */

import express from 'express';
import * as notificationController from '../controllers/notificationController.js';

const router = express.Router();

// GET /api/notifications - Fetch all notifications for a user
router.get('/', notificationController.getNotifications);

// GET /api/notifications/:id - Get specific notification details
router.get('/:id', notificationController.getNotificationById);

// POST /api/notifications/send - Send a new notification (email/SMS/push)
router.post('/send', notificationController.sendNotification);

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/:id/read', notificationController.markAsRead);

// DELETE /api/notifications/:id - Delete a notification
router.delete('/:id', notificationController.deleteNotification);

export default router;
