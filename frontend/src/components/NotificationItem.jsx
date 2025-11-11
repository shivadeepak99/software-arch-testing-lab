import React, { useState } from 'react';
import { markAsRead, deleteNotification } from '../services/notificationApi';

const NotificationItem = ({ notification, onRefresh }) => {
  const [loading, setLoading] = useState(false);

  const handleMarkAsRead = async () => {
    try {
      setLoading(true);
      await markAsRead(notification.id);
      onRefresh();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      await deleteNotification(notification.id);
      onRefresh();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChannelIcon = (channel) => {
    switch (channel) {
      case 'email':
        return '📧';
      case 'sms':
        return '📱';
      case 'push':
        return '🔔';
      default:
        return '📬';
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <li 
      className={`notification-item ${notification.status}`}
      role="listitem"
      data-testid="notification-item"
    >
      <div className="notification-item-header">
        <span className={`notification-type ${notification.type}`}>
          {notification.type.replace(/_/g, ' ')}
        </span>
        <span className="notification-channel">
          {getChannelIcon(notification.channel)}
          {notification.channel.toUpperCase()}
        </span>
      </div>

      <div className="notification-message">{notification.message}</div>

      <div className="notification-time">
        {formatTime(notification.createdAt)}
        {notification.status === 'read' && notification.readAt && (
          <span> • Read {formatTime(notification.readAt)}</span>
        )}
      </div>

      <div className="action-buttons">
        {notification.status === 'unread' && (
          <button
            className="btn btn-read"
            onClick={handleMarkAsRead}
            disabled={loading}
            data-testid="mark-read-btn"
          >
            Mark as Read
          </button>
        )}
        <button
          className="btn btn-delete"
          onClick={handleDelete}
          disabled={loading}
          data-testid="delete-btn"
        >
          Delete
        </button>
      </div>
    </li>
  );
};

export default NotificationItem;
