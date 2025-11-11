/**
 * Component Tests for NotificationItem
 * Testing rendering, user interactions, and API calls
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NotificationItem from '../components/NotificationItem';
import * as notificationApi from '../services/notificationApi';

// Mock the API module
vi.mock('../services/notificationApi');

describe('NotificationItem Component', () => {
  const mockNotification = {
    id: 'test-123',
    userId: 'patient123',
    type: 'appointment_reminder',
    channel: 'email',
    message: 'Your appointment with Dr. Smith is tomorrow at 10 AM',
    status: 'unread',
    createdAt: new Date().toISOString(),
    readAt: null
  };

  const mockRefresh = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render notification item correctly', () => {
    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);

    expect(screen.getByText(/Your appointment with Dr. Smith/i)).toBeInTheDocument();
    expect(screen.getByText(/appointment reminder/i)).toBeInTheDocument();
    expect(screen.getByText(/EMAIL/i)).toBeInTheDocument();
  });

  it('should display correct channel icon for email', () => {
    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const channelText = screen.getByText(/EMAIL/i).parentElement;
    expect(channelText.textContent).toContain('📧');
  });

  it('should display correct channel icon for SMS', () => {
    const smsNotification = { ...mockNotification, channel: 'sms' };
    render(<NotificationItem notification={smsNotification} onRefresh={mockRefresh} />);
    
    const channelText = screen.getByText(/SMS/i).parentElement;
    expect(channelText.textContent).toContain('📱');
  });

  it('should display correct channel icon for push', () => {
    const pushNotification = { ...mockNotification, channel: 'push' };
    render(<NotificationItem notification={pushNotification} onRefresh={mockRefresh} />);
    
    const channelText = screen.getByText(/PUSH/i).parentElement;
    expect(channelText.textContent).toContain('🔔');
  });

  it('should show "Mark as Read" button for unread notifications', () => {
    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    expect(screen.getByTestId('mark-read-btn')).toBeInTheDocument();
  });

  it('should not show "Mark as Read" button for read notifications', () => {
    const readNotification = {
      ...mockNotification,
      status: 'read',
      readAt: new Date().toISOString()
    };

    render(<NotificationItem notification={readNotification} onRefresh={mockRefresh} />);
    
    expect(screen.queryByTestId('mark-read-btn')).not.toBeInTheDocument();
  });

  it('should always show delete button', () => {
    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    expect(screen.getByTestId('delete-btn')).toBeInTheDocument();
  });

  it('should call markAsRead API when "Mark as Read" is clicked', async () => {
    notificationApi.markAsRead.mockResolvedValue({});

    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const markReadBtn = screen.getByTestId('mark-read-btn');
    fireEvent.click(markReadBtn);

    await waitFor(() => {
      expect(notificationApi.markAsRead).toHaveBeenCalledWith('test-123');
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it('should call deleteNotification API when "Delete" is clicked', async () => {
    notificationApi.deleteNotification.mockResolvedValue({});

    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const deleteBtn = screen.getByTestId('delete-btn');
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(notificationApi.deleteNotification).toHaveBeenCalledWith('test-123');
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it('should disable buttons while loading', async () => {
    notificationApi.markAsRead.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const markReadBtn = screen.getByTestId('mark-read-btn');
    fireEvent.click(markReadBtn);

    expect(markReadBtn).toBeDisabled();
    expect(screen.getByTestId('delete-btn')).toBeDisabled();
  });

  it('should format time correctly for recent notifications', () => {
    const recentNotification = {
      ...mockNotification,
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 mins ago
    };

    render(<NotificationItem notification={recentNotification} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/30m ago/i)).toBeInTheDocument();
  });

  it('should apply correct CSS class for unread notifications', () => {
    const { container } = render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const notificationItem = container.querySelector('.notification-item');
    expect(notificationItem).toHaveClass('unread');
  });

  it('should apply correct CSS class for read notifications', () => {
    const readNotification = { ...mockNotification, status: 'read' };
    const { container } = render(<NotificationItem notification={readNotification} onRefresh={mockRefresh} />);
    
    const notificationItem = container.querySelector('.notification-item');
    expect(notificationItem).toHaveClass('read');
  });

  it('should handle API errors gracefully on mark as read', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    notificationApi.markAsRead.mockRejectedValue(new Error('API Error'));

    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const markReadBtn = screen.getByTestId('mark-read-btn');
    fireEvent.click(markReadBtn);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });

  it('should handle API errors gracefully on delete', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    notificationApi.deleteNotification.mockRejectedValue(new Error('API Error'));

    render(<NotificationItem notification={mockNotification} onRefresh={mockRefresh} />);
    
    const deleteBtn = screen.getByTestId('delete-btn');
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });
});
