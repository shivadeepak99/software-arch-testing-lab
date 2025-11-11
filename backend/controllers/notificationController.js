/**
 * Notification Controller - Business logic central
 */

import * as notificationService from '../services/notificationService.js';
import { v4 as uuidv4 } from 'uuid';

// In-memory storage (for demo purposes - would use MongoDB/PostgreSQL in production)
let notificationsDB = [];

/**
 * GET /api/notifications?userId=xxx&status=unread
 * Fetch notifications for a user (filtered by status if needed)
 */
export const getNotifications = (req, res) => {
  try {
    const { userId, status } = req.query;
    
    let notifications = notificationsDB;

    if (userId) {
      notifications = notifications.filter(n => n.userId === userId);
    }

    if (status) {
      notifications = notifications.filter(n => n.status === status);
    }

    // Sort by newest first (because we're organized like that 💅)
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/notifications/:id
 * Get a specific notification by ID
 */
export const getNotificationById = (req, res) => {
  try {
    const { id } = req.params;
    const notification = notificationsDB.find(n => n.id === id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * POST /api/notifications/send
 * Send a notification (appointment reminder, alert, etc.)
 * Body: { userId, type, channel, message, metadata }
 */
export const sendNotification = async (req, res) => {
  try {
    const { userId, type, channel, message, metadata } = req.body;

   
    if (!userId || !type || !channel || !message) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: userId, type, channel, message'
      });
    }

    // Valid channels: email, sms, push
    const validChannels = ['email', 'sms', 'push'];
    if (!validChannels.includes(channel)) {
      return res.status(400).json({
        success: false,
        error: `Invalid channel. Must be one of: ${validChannels.join(', ')}`
      });
    }

    const notification = {
      id: uuidv4(),
      userId,
      type, // 'appointment_reminder', 'prescription_ready', 'payment_success', etc.
      channel,
      message,
      metadata: metadata || {},
      status: 'unread',
      createdAt: new Date().toISOString(),
      readAt: null
    };

    // Send via appropriate channel (email/SMS/push)
    let deliveryResult;
    if (channel === 'email') {
      deliveryResult = await notificationService.sendEmail(userId, message, metadata);
    } else if (channel === 'sms') {
      deliveryResult = await notificationService.sendSMS(userId, message, metadata);
    } else if (channel === 'push') {
      deliveryResult = await notificationService.sendPush(userId, message, metadata);
    }

    notification.deliveryStatus = deliveryResult.success ? 'sent' : 'failed';
    notification.deliveryDetails = deliveryResult;

    // Store notification
    notificationsDB.push(notification);

    res.status(201).json({
      success: true,
      message: 'Notification sent successfully!',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark notification as read
 */
export const markAsRead = (req, res) => {
  try {
    const { id } = req.params;
    const notification = notificationsDB.find(n => n.id === id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    notification.status = 'read';
    notification.readAt = new Date().toISOString();

    res.status(200).json({
      success: true,
      message: 'Marked as read! Clean and organized~ 🧹',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 */
export const deleteNotification = (req, res) => {
  try {
    const { id } = req.params;
    const index = notificationsDB.findIndex(n => n.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    notificationsDB.splice(index, 1);

    res.status(200).json({
      success: true,
      message: 'Notification deleted! '
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// For testing purposes - reset the DB
export const resetDatabase = () => {
  notificationsDB = [];
};
