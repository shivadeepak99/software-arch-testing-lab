# OHAS Notification System

**Online Healthcare Appointment System - Notification Module**

A comprehensive notification system for healthcare appointment management, supporting email, SMS, and push notifications with complete testing coverage using Vitest.

## 🏥 Project Overview

This notification system is part of the Online Healthcare Appointment System (OHAS) that enables:
- **Appointment Reminders**: Email/SMS/Push notifications for upcoming appointments
- **Prescription Alerts**: Notifications when prescriptions are ready
- **Payment Confirmations**: Success notifications after payment processing
- **Multi-Channel Delivery**: Support for Email, SMS, and Push notifications

## 🚀 Features

- ✅ RESTful API for notification management
- ✅ Multi-channel notification delivery (Email, SMS, Push)
- ✅ In-memory storage (production-ready for database integration)
- ✅ Comprehensive unit testing with Vitest
- ✅ API integration testing with Supertest
- ✅ Full test coverage reporting
- ✅ OpenAPI/Swagger documentation

## 📁 Project Structure

```
backend/
├── controllers/
│   └── notificationController.js    # Business logic
├── services/
│   └── notificationService.js       # Notification delivery
├── routes/
│   └── notificationRoutes.js        # API routes
├── tests/
│   ├── notificationService.test.js  # Service unit tests
│   ├── notificationController.test.js # Controller unit tests
│   └── api.integration.test.js      # API integration tests
├── server.js                         # Express app
├── vitest.config.js                 # Vitest configuration
├── package.json
└── .env
```

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES6 Modules)
- **Framework**: Express.js
- **Testing**: Vitest + @vitest/ui + @vitest/coverage-v8
- **API Testing**: Supertest
- **Utilities**: UUID, dotenv, nodemailer

## 📦 Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install
```

## 🔧 Environment Configuration

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development

EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

## 🚀 Running the Application

```bash
# Start development server
npm run dev

# Start production server
npm start
```

Server will run on `http://localhost:5000`

## 🧪 Running Tests

```bash
# Run all tests with coverage
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

### Test Coverage

The project includes:
- **17 Unit Tests** for notification service
- **25+ Unit Tests** for notification controller
- **30+ Integration Tests** for API endpoints

Expected coverage: **>80%** for lines, functions, branches, and statements

## 📚 API Endpoints

### Health Check
```http
GET /health
```

### Notification Operations

#### Send Notification
```http
POST /api/notifications/send
Content-Type: application/json

{
  "userId": "patient123",
  "type": "appointment_reminder",
  "channel": "email",
  "message": "Your appointment with Dr. Smith is tomorrow at 10 AM",
  "metadata": {
    "email": "patient@example.com",
    "doctorName": "Dr. Smith",
    "appointmentTime": "2025-11-12T10:00:00Z"
  }
}
```

#### Get All Notifications
```http
GET /api/notifications?userId=patient123&status=unread
```

#### Get Notification by ID
```http
GET /api/notifications/{notificationId}
```

#### Mark as Read
```http
PUT /api/notifications/{notificationId}/read
```

#### Delete Notification
```http
DELETE /api/notifications/{notificationId}
```

## 📊 Notification Types

| Type | Description | Use Case |
|------|-------------|----------|
| `appointment_reminder` | Upcoming appointment alert | Sent 24h before appointment |
| `prescription_ready` | Prescription pickup alert | When doctor uploads prescription |
| `payment_success` | Payment confirmation | After successful payment |
| `appointment_confirmed` | Booking confirmation | After appointment booking |
| `doctor_message` | Direct message from doctor | Doctor communication |

## 🔔 Notification Channels

1. **Email** - Using Nodemailer (SMTP/SendGrid)
2. **SMS** - Using Twilio/AWS SNS
3. **Push** - Using Firebase Cloud Messaging (FCM)

## 🧪 Test Execution Examples

### Running Unit Tests
```bash
npm test notificationService.test.js
npm test notificationController.test.js
```

### Running Integration Tests
```bash
npm test api.integration.test.js
```

### Viewing Coverage Report
```bash
npm test
# Coverage report will be in coverage/index.html
```

## 📸 Screenshots

Screenshots of test execution results should include:

1. **Vitest Unit Test Results** - All service and controller tests passing
2. **API Integration Test Results** - All endpoint tests passing
3. **Coverage Report** - Lines/Functions/Branches/Statements coverage >80%
4. **Vitest UI** - Interactive test viewer (optional)

## 🏗️ Production Considerations

For production deployment:

1. Replace in-memory storage with MongoDB/PostgreSQL
2. Configure actual email service (SendGrid/AWS SES)
3. Set up Twilio for SMS notifications
4. Integrate Firebase Cloud Messaging for push notifications
5. Add rate limiting and authentication
6. Implement notification queuing (Bull/Redis)
7. Add logging with Winston/Morgan

## 🤝 Integration with OHAS Modules

This notification system integrates with:

- **Patient Registration (PR)**: Welcome emails
- **Doctor Search & Booking (DSB)**: Appointment confirmations
- **E-Prescription Management (EPM)**: Prescription ready alerts
- **Payment Gateway (PG)**: Payment success notifications
- **Health Record API (HRA)**: Health data sync alerts

## 📝 Testing Framework Coverage

| Testing Type | Framework | Files Tested |
|--------------|-----------|--------------|
| Unit Testing | Vitest | Service, Controller |
| Integration Testing | Vitest + Supertest | API Endpoints |
| API Documentation | OpenAPI 3.0 | All endpoints |
| Coverage Reporting | @vitest/coverage-v8 | All source files |

## 📄 License

MIT License

---

**Built with ❤️ for Online Healthcare Appointment System (OHAS)**
"# software-arch-testing-lab" 
