# Finance Backend

A comprehensive Node.js-based finance management application with user authentication, transaction tracking, analytics, and admin features. Built with modern web technologies for secure and efficient financial data management.

## 🚀 Features

- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin, Analyst, Viewer)
  - Secure password hashing with bcrypt

- **Transaction Management**
  - Create, read, update, delete financial records
  - Income and expense tracking
  - Category-based organization
  - Date-based transactions

- **Advanced Analytics & Charts**
  - Income vs Expense visualization (Doughnut Chart)
  - Category-wise spending analysis (Horizontal Bar Chart)
  - Monthly trends analysis (Line Chart)
  - Real-time dashboard updates

- **Sorting & Filtering**
  - Sort by date, amount, category, type
  - Filter by type, category, date range
  - Text search across categories and notes
  - Pagination support

- **Comprehensive Logging**
  - Winston-based logging system
  - Date-wise success and error logs
  - HTTP request tracking
  - Audit trail for all operations

- **API Documentation**
  - Swagger/OpenAPI documentation
  - Interactive API testing interface

- **Security Features**
  - Rate limiting
  - Input validation with Joi
  - CORS protection
  - Helmet security headers
  - Request logging and monitoring

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js with ES modules
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **Password Hashing**: bcryptjs
- **Validation**: Joi
- **Logging**: Winston with Daily Rotate File
- **Security**: Helmet, CORS, Express Rate Limit
- **Documentation**: Swagger/OpenAPI

### Frontend
- **HTML5/CSS3**: Vanilla web technologies
- **JavaScript**: ES6+ modules
- **Data Grid**: AG Grid Community Edition
- **Charts**: Chart.js 4.x
- **Styling**: Custom CSS with responsive design

### Development Tools
- **Process Manager**: Nodemon
- **Environment**: dotenv
- **Testing**: Manual testing (no automated tests configured)

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finance-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database
   MONGO_URI=mongodb://127.0.0.1:27017/finance-db

   # JWT Security
   JWT_SECRET=your-super-secret-jwt-key-here-min-32-chars
   JWT_EXPIRE=1h
   JWT_REFRESH_SECRET=your-refresh-secret-key-here
   JWT_REFRESH_EXPIRE=7d

   # Security
   BCRYPT_ROUNDS=12
   ENCRYPTION_KEY=32-character-encryption-key-for-sensitive-data
   RATE_LIMIT_WINDOW=15
   RATE_LIMIT_MAX=100
   AUTH_RATE_LIMIT_MAX=5

   # Logging
   LOG_LEVEL=info

   # Email (for notifications - optional)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

4. **Start MongoDB**
   Ensure MongoDB is running on your system or update `MONGO_URI` for cloud instance.

5. **Seed the database** (optional)
   ```bash
   npm run seed
   ```

## 🚀 Usage

### Development Mode
```bash
npm run dev
```
Starts the server with nodemon for automatic restarts on file changes.

### Production Mode
```bash
npm start
```
Starts the server in production mode.

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run seed` - Populate database with sample data
- `npm test` - Run tests (currently placeholder)

## 🔐 Login Details

The application includes three default user roles for testing:

| Role    | Email            | Password   | Permissions |
|---------|------------------|------------|-------------|
| Admin   | admin@test.com   | Admin@123   | Full access: user management, all records, analytics |
| Analyst | analyst@test.com | analyst123 | Read/write records, analytics, no user management |
| Viewer  | viewer@test.com  | Viewer@123  | Read-only access to records and analytics |

### Role Permissions
- **Admin**: Create/manage users, full CRUD on records, access all analytics
- **Analyst**: Create/read/update/delete own records, access analytics
- **Viewer**: Read own records and analytics only

## 🌐 URLs

### Frontend UI
- **Login Page**: `http://localhost:5000/ui/login.html`
- **Dashboard**: `http://localhost:5000/ui/dashboard.html`
- **Static Assets**: Served from `/ui/` path

### API Endpoints
- **Base URL**: `http://localhost:5000/api`
- **Authentication**: `/api/auth`
  - `POST /api/auth/register` - User registration
  - `POST /api/auth/login` - User login
  - `POST /api/auth/logout` - User logout
  - `POST /api/auth/change-password` - Change password
  - `GET /api/auth/sessions` - Get active sessions
  - `DELETE /api/auth/sessions/{sessionId}` - Terminate session
  - `POST /api/auth/create-user` - Admin: Create new user
- **Records**: `/api/records`
  - `GET /api/records` - Get user records (with sorting/filtering)
  - `POST /api/records` - Create new record
  - `PUT /api/records/:id` - Update record
  - `DELETE /api/records/:id` - Delete record
- **Dashboard**: `/api/dashboard`
  - `GET /api/dashboard/summary` - Income/expense totals
  - `GET /api/dashboard/category` - Category breakdown
  - `GET /api/dashboard/trends` - Monthly trends
  - `GET /api/dashboard/recent` - Recent transactions

### API Documentation
- **Swagger UI**: `http://localhost:5000/api-docs`
- Interactive API documentation with testing capabilities

## 📊 Charts & Analytics

### Available Charts
1. **Income vs Expense** (Doughnut Chart)
   - Visual breakdown of total income vs expenses
   - Percentage distribution
   - Color-coded (Green/Red)

2. **Category Breakdown** (Horizontal Bar Chart)
   - Expense amounts by category
   - Top spending categories
   - Formatted currency display

3. **Monthly Trends** (Line Chart)
   - Income and expense trends over time
   - Month-by-month comparison
   - Interactive hover tooltips

### Chart Features
- Responsive design for all screen sizes
- Real-time updates when data changes
- Chart.js 4.x library integration
- Custom color schemes and formatting

## 🔍 Sorting & Filtering

### Sort Options
- **Date Created**: When the record was added to the system
- **Transaction Date**: The actual transaction date
- **Amount**: Transaction amount (ascending/descending)
- **Category**: Alphabetical category sorting
- **Type**: Income/Expense grouping

### Filter Options
- **Type**: Filter by Income or Expense
- **Category**: Exact category match
- **Date Range**: Start and end date filtering
- **Search**: Text search in category and notes fields
- **Page Size**: 5, 10, or 20 records per page

### API Query Parameters
```
GET /api/records?sortBy=amount&sortOrder=desc&type=income&limit=10&search=rent&startDate=2024-01-01
```

## 📝 Logging

### Log Levels
- **error**: Critical errors and failures
- **warn**: Warnings and potential issues
- **info**: General informational messages
- **http**: HTTP request/response logs
- **debug**: Detailed debugging information

### Log Files (Date-wise rotation)
- **success-YYYY-MM-DD.log**: Info, warn, and success operations
- **error-YYYY-MM-DD.log**: Error-level logs only
- **http.log**: HTTP request logs (static file)

### Configuration
Set `LOG_LEVEL` in `.env`:
- `debug`: All levels (development)
- `info`: Info and above (production default)
- `warn`: Warnings and errors only
- `error`: Errors only

### Log Location
All logs are stored in the `logs/` directory with automatic rotation:
- Max file size: 5MB
- Max retention: 14 days
- Daily rotation at midnight

## 🏗 Project Structure

```
finance-backend/
├── logs/                          # Log files directory
├── public/                        # Frontend static files
│   ├── css/
│   │   └── app.css               # Main stylesheet
│   ├── js/
│   │   ├── api.js                # API client utilities
│   │   ├── charts.js             # Chart initialization
│   │   ├── dashboard.js          # Dashboard logic
│   │   └── login.js              # Login page logic
│   ├── dashboard.html            # Main dashboard UI
│   └── login.html                # Login page UI
├── src/
│   ├── config/
│   │   ├── logger.js             # Winston logger config
│   │   └── swagger.js            # Swagger documentation
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── dashboardController.js # Analytics logic
│   │   └── recordController.js   # Record CRUD logic
│   ├── middlewares/
│   │   ├── authMiddleware.js     # JWT authentication
│   │   ├── errorMiddleware.js    # Error handling
│   │   ├── rateLimiter.js        # Rate limiting
│   │   ├── requestLogger.js      # HTTP logging
│   │   ├── roleMiddleware.js     # Role authorization
│   │   └── validateMiddleware.js # Input validation
│   ├── models/
│   │   ├── AuditLog.js           # Audit log model
│   │   ├── Record.js             # Transaction record model
│   │   └── User.js               # User model
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── dashboardRoutes.js    # Dashboard endpoints
│   │   └── recordRoutes.js       # Record endpoints
│   ├── services/
│   │   ├── auditService.js       # Audit logging
│   │   ├── authService.js        # Auth business logic
│   │   ├── dashboardService.js   # Analytics calculations
│   │   └── recordService.js      # Record operations
│   ├── utils/
│   │   ├── createAdmin.js        # Default admin creation
│   │   └── seedData.js           # Database seeding
│   └── app.js                    # Express app setup
├── .env                          # Environment variables
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

## 🔒 Security Features

### Authentication & Authorization
- **JWT-based Authentication** with access and refresh tokens
- **Role-based Access Control** (Admin, Analyst, Viewer)
- **Multi-Factor Authentication** (TOTP) support
- **Account Lockout** after 5 failed login attempts (2-hour lock)
- **Password Policies** with complexity requirements and expiration
- **Secure Password Hashing** with bcrypt (12 rounds)

### Session Management
- **Token Blacklisting** for logout and session termination
- **Session Tracking** with device and IP monitoring
- **Force Logout** capability for all user sessions
- **Session Expiry** and automatic cleanup

### Input Security
- **Input Sanitization** to prevent XSS attacks
- **CSRF Protection** with token validation
- **SQL Injection Prevention** via parameterized queries
- **Data Validation** with Joi schemas

### Financial Audit Trail
- **Immutable Transaction Logs** with SHA-256 hashing
- **Blockchain-style Audit Chain** for integrity verification
- **Compliance Monitoring** for high-value transactions
- **Regulatory Reporting** capabilities
- **Suspicious Activity Detection**

### Infrastructure Security
- **Secure Secret Management** with encryption
- **Rate Limiting** (100 req/15min general, 5 req/15min auth)
- **Helmet Security Headers** with CSP
- **CORS Configuration** for cross-origin protection
- **Request Logging** and monitoring

### Data Protection
- **Encryption at Rest** capability for sensitive data
- **Password History** (prevents reuse of last 5 passwords)
- **Account Status Management** (active/inactive/locked)
- **Login Attempt Tracking** with IP and device info

## 🧪 Testing the Security Features

### 1. Account Lockout Testing
```bash
# Attempt login with wrong password 5 times
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"wrongpassword"}'

# 6th attempt should be blocked
```

### 2. Password Policy Testing
```bash
# Try weak password (should fail)
curl -X POST http://localhost:5000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"oldpass","newPassword":"weak"}'
```

### 3. Session Management Testing
```bash
# Get active sessions
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/auth/sessions

# Logout from all sessions
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. CSRF Protection Testing
```bash
# API calls without CSRF token should fail for sensitive operations
curl -X POST http://localhost:5000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"pass","newPassword":"NewPass123!"}'
```

### 5. Financial Audit Trail Verification
```bash
# Check MongoDB for audit records
mongosh finance-db --eval "db.financialaudits.find().limit(5)"
```

## 📊 Security Monitoring

### Log Files to Monitor
- `logs/error-YYYY-MM-DD.log` - Security violations and errors
- `logs/success-YYYY-MM-DD.log` - Successful operations
- `logs/http.log` - All API requests with IP tracking

### Key Security Events to Monitor
- Multiple failed login attempts
- Account lockouts
- Password changes
- Suspicious transaction patterns
- High-value transaction alerts

## 🚨 Security Best Practices Implemented

- ✅ **Defense in Depth**: Multiple security layers
- ✅ **Fail-Safe Defaults**: Secure by default configuration
- ✅ **Principle of Least Privilege**: Minimal required permissions
- ✅ **Secure Defaults**: Strong password policies, short token expiry
- ✅ **Audit Everything**: Comprehensive logging and monitoring
- ✅ **Input Validation**: All inputs sanitized and validated
- ✅ **Error Handling**: No sensitive information in error messages
- ✅ **Rate Limiting**: Protection against brute force and DoS
- ✅ **Session Security**: Secure session management and timeout
- ✅ **Data Encryption**: Sensitive data encrypted at rest

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For issues or questions:
- Check the logs in `logs/` directory
- Review Swagger documentation at `/api-docs`
- Ensure MongoDB is running and accessible
- Verify environment variables are set correctly</content>
<parameter name="filePath">/Users/antrikshshah/Desktop/finance-backend/README.md