/**
 * Component Tests for NotificationList
 * Testing list rendering and empty states
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import NotificationList from '../components/NotificationList';

describe('NotificationList Component', () => {
  const mockRefresh = vi.fn();

  const mockNotifications = [
    {
      id: '1',
      userId: 'patient123',
      type: 'appointment_reminder',
      channel: 'email',
      message: 'Appointment with Dr. Smith tomorrow',
      status: 'unread',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      userId: 'patient123',
      type: 'prescription_ready',
      channel: 'sms',
      message: 'Prescription ready for pickup',
      status: 'read',
      createdAt: new Date().toISOString()
    },
    {
      id: '3',
      userId: 'patient123',
      type: 'payment_success',
      channel: 'push',
      message: 'Payment received',
      status: 'unread',
      createdAt: new Date().toISOString()
    }
  ];

  it('should render list of notifications', () => {
    render(<NotificationList notifications={mockNotifications} onRefresh={mockRefresh} />);
    
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(3);
  });

  it('should render notification messages correctly', () => {
    render(<NotificationList notifications={mockNotifications} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/Appointment with Dr. Smith tomorrow/i)).toBeInTheDocument();
    expect(screen.getByText(/Prescription ready for pickup/i)).toBeInTheDocument();
    expect(screen.getByText(/Payment received/i)).toBeInTheDocument();
  });

  it('should show empty state when no notifications', () => {
    render(<NotificationList notifications={[]} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
    expect(screen.getByText(/You're all caught up!/i)).toBeInTheDocument();
  });

  it('should show empty state when notifications is null', () => {
    render(<NotificationList notifications={null} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
  });

  it('should show empty state when notifications is undefined', () => {
    render(<NotificationList notifications={undefined} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
  });

  it('should render with role="list"', () => {
    render(<NotificationList notifications={mockNotifications} onRefresh={mockRefresh} />);
    
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('should pass notification data to NotificationItem components', () => {
    render(<NotificationList notifications={[mockNotifications[0]]} onRefresh={mockRefresh} />);
    
    expect(screen.getByText(/appointment reminder/i)).toBeInTheDocument();
    expect(screen.getByText(/EMAIL/i)).toBeInTheDocument();
  });

  it('should render single notification correctly', () => {
    render(<NotificationList notifications={[mockNotifications[0]]} onRefresh={mockRefresh} />);
    
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(1);
  });

  it('should display empty state icon', () => {
    render(<NotificationList notifications={[]} onRefresh={mockRefresh} />);
    
    const emptyDiv = screen.getByText(/No notifications yet/i).parentElement;
    expect(emptyDiv.textContent).toContain('🔔');
  });
});
