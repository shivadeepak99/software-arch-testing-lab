/**
 * Seed Script - Populate Demo Notifications
 * Run this to see notifications in the frontend UI!
 */

const API_URL = 'http://localhost:5000/api/notifications';

const demoNotifications = [
  {
    userId: 'patient123',
    type: 'appointment_reminder',
    channel: 'email',
    message: '🏥 Your appointment with Dr. Sarah Smith is scheduled for tomorrow at 10:00 AM',
    metadata: {
      email: 'patient123@example.com',
      doctorName: 'Dr. Sarah Smith',
      appointmentTime: '2025-11-12T10:00:00Z',
      specialization: 'Cardiology'
    }
  },
  {
    userId: 'patient123',
    type: 'prescription_ready',
    channel: 'sms',
    message: '💊 Your prescription for Blood Pressure medication is ready for pickup at City Pharmacy',
    metadata: {
      phoneNumber: '+1234567890',
      pharmacyName: 'City Pharmacy',
      prescriptionId: 'RX-2024-1001'
    }
  },
  {
    userId: 'patient123',
    type: 'payment_success',
    channel: 'push',
    message: '✅ Payment of $150 received successfully for consultation with Dr. Smith',
    metadata: {
      deviceToken: 'device-token-123',
      amount: 150,
      paymentMethod: 'Credit Card',
      transactionId: 'TXN-987654'
    }
  },
  {
    userId: 'patient123',
    type: 'appointment_confirmed',
    channel: 'email',
    message: '📅 Appointment confirmed! Dr. John Lee will see you on Nov 15 at 2:00 PM',
    metadata: {
      email: 'patient123@example.com',
      doctorName: 'Dr. John Lee',
      appointmentTime: '2025-11-15T14:00:00Z',
      location: 'Main Hospital, Room 302'
    }
  },
  {
    userId: 'patient123',
    type: 'appointment_reminder',
    channel: 'sms',
    message: '⏰ Reminder: Your dental checkup is in 2 hours at Green Dental Clinic',
    metadata: {
      phoneNumber: '+1234567890',
      appointmentTime: '2025-11-11T16:00:00Z',
      clinicName: 'Green Dental Clinic'
    }
  },
  {
    userId: 'patient123',
    type: 'prescription_ready',
    channel: 'email',
    message: '📋 Lab results are ready. Please check your patient portal',
    metadata: {
      email: 'patient123@example.com',
      testType: 'Blood Test',
      resultUrl: 'https://portal.ohas.health/results/12345'
    }
  }
];

async function seedNotifications() {
  console.log('🌱 Starting notification seeding...\n');

  for (let i = 0; i < demoNotifications.length; i++) {
    const notification = demoNotifications[i];
    
    try {
      const response = await fetch(`${API_URL}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(notification)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log(`✅ [${i + 1}/${demoNotifications.length}] Created: ${notification.type} via ${notification.channel}`);
      } else {
        console.log(`❌ Failed to create notification: ${data.error}`);
      }
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      console.log('\n⚠️  Make sure the backend server is running!');
      console.log('   Run: cd backend && npm start\n');
      break;
    }

    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('\n🎉 Seeding complete!');
  console.log('📱 Open http://localhost:3000 to see the notifications in the UI\n');
}

// Run the seeding
seedNotifications().catch(error => {
  console.error('Seeding failed:', error);
});
