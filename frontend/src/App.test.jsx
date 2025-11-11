/**
 * Component Tests for App
 * Testing main application component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import * as notificationApi from '../services/notificationApi';

// Mock the API module
vi.mock('../services/notificationApi');

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render app header', () => {
    notificationApi.getNotifications.mockResolvedValue([]);
    
    render(<App />);
    
    expect(screen.getByText(/OHAS Notification System/i)).toBeInTheDocument();
    expect(screen.getByText(/Online Healthcare Appointment System/i)).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    notificationApi.getNotifications.mockResolvedValue([]);
    
    render(<App />);
    
    expect(screen.getByText(/Loading notifications/i)).toBeInTheDocument();
  });

  it('should fetch and display notifications on mount', async () => {
    const mockNotifications = [
      {
        id: '1',
        userId: 'patient123',
        type: 'appointment_reminder',
        channel: 'email',
        message: 'Test notification',
        status: 'unread',
        createdAt: new Date().toISOString()
      }
    ];

    notificationApi.getNotifications.mockResolvedValue(mockNotifications);
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/Test notification/i)).toBeInTheDocument();
    });
  });

  it('should call getNotifications API with correct userId', async () => {
    notificationApi.getNotifications.mockResolvedValue([]);
    
    render(<App />);
    
    await waitFor(() => {
      expect(notificationApi.getNotifications).toHaveBeenCalledWith('patient123');
    });
  });

  it('should display unread count correctly', async () => {
    const mockNotifications = [
      {
        id: '1',
        userId: 'patient123',
        type: 'appointment_reminder',
        channel: 'email',
        message: 'Notification 1',
        status: 'unread',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        userId: 'patient123',
        type: 'prescription_ready',
        channel: 'sms',
        message: 'Notification 2',
        status: 'unread',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        userId: 'patient123',
        type: 'payment_success',
        channel: 'push',
        message: 'Notification 3',
        status: 'read',
        createdAt: new Date().toISOString()
      }
    ];

    notificationApi.getNotifications.mockResolvedValue(mockNotifications);
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('2 Unread')).toBeInTheDocument();
    });
  });

  it('should display 0 unread when all notifications are read', async () => {
    const mockNotifications = [
      {
        id: '1',
        userId: 'patient123',
        type: 'appointment_reminder',
        channel: 'email',
        message: 'Notification 1',
        status: 'read',
        createdAt: new Date().toISOString()
      }
    ];

    notificationApi.getNotifications.mockResolvedValue(mockNotifications);
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('0 Unread')).toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    notificationApi.getNotifications.mockRejectedValue(new Error('API Error'));
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load notifications/i)).toBeInTheDocument();
    });

    consoleErrorSpy.mockRestore();
  });

  it('should display error message when fetch fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    notificationApi.getNotifications.mockRejectedValue(new Error('Network error'));
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load notifications. Please try again./i)).toBeInTheDocument();
    });

    consoleErrorSpy.mockRestore();
  });

  it('should show empty state when no notifications are returned', async () => {
    notificationApi.getNotifications.mockResolvedValue([]);
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
    });
  });

  it('should have notification container with correct class', async () => {
    notificationApi.getNotifications.mockResolvedValue([]);
    
    const { container } = render(<App />);
    
    await waitFor(() => {
      expect(container.querySelector('.notification-container')).toBeInTheDocument();
    });
  });
});
