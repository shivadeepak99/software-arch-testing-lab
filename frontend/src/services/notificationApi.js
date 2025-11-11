import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/notifications';

export const getNotifications = async (userId, status) => {
  try {
    const params = {};
    if (userId) params.userId = userId;
    if (status) params.status = status;

    const response = await axios.get(API_BASE_URL, { params });
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

export const getNotificationById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/${id}`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching notification:', error);
    throw error;
  }
};

export const sendNotification = async (notificationData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/send`, notificationData);
    return response.data.data;
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

export const markAsRead = async (id) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/${id}/read`);
    return response.data.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

export const deleteNotification = async (id) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};
