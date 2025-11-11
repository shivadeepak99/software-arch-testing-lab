import React from 'react';
import NotificationItem from './NotificationItem';

const NotificationList = ({ notifications, onRefresh }) => {
  if (!notifications || notifications.length === 0) {
    return (
      <div className="no-notifications">
        <div className="no-notifications-icon">🔔</div>
        <p>No notifications yet</p>
        <p style={{ fontSize: '0.9rem', marginTop: '10px' }}>
          You're all caught up!
        </p>
      </div>
    );
  }

  return (
    <ul className="notification-list" role="list">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onRefresh={onRefresh}
        />
      ))}
    </ul>
  );
};

export default NotificationList;
