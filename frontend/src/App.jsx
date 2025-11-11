import React, { useState, useEffect } from 'react';
import NotificationList from './components/NotificationList';
import { getNotifications } from './services/notificationApi';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId] = useState('patient123'); // Demo user

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications(userId);
      setNotifications(data);
      setError(null);
    } catch (err) {
      setError('Failed to load notifications. Please try again.');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchNotifications();
  };

  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <div className="app">
      <header className="header">
        <h1>🏥 OHAS Notification System</h1>
        <p>Online Healthcare Appointment System - Patient Dashboard</p>
      </header>

      <div className="notification-container">
        <div className="notification-header">
          <h2 className="notification-title">Your Notifications</h2>
          <span className="notification-badge">{unreadCount} Unread</span>
        </div>

        {error && <div className="error">{error}</div>}

        {loading ? (
          <div className="loading">Loading notifications...</div>
        ) : (
          <NotificationList 
            notifications={notifications}
            onRefresh={handleRefresh}
          />
        )}
      </div>
    </div>
  );
}

export default App;
