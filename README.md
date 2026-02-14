# Secure E-Commerce Platform with Threat Detection

A comprehensive educational e-commerce web application demonstrating professional security practices, including real-time threat detection, brute-force protection, and input validation.

## 🎯 Features

### Security Features
- **Advanced Threat Detection**: Real-time detection of SQL injection, XSS, command injection, path traversal, and more
- **Brute Force Protection**: Progressive IP blocking with escalating timeouts
- **Rate Limiting**: Per-IP request throttling
- **Input Validation**: Comprehensive validation across all user inputs
- **Security Logging**: Detailed logs with OWASP Top 10 mapping
- **Generic Error Messages**: User-facing messages don't reveal security details

### E-Commerce Features
- **Product Catalog**: Browse products with categories and search
- **Shopping Cart**: Add/remove items with quantity management
- **Order Management**: Place orders and view order history
- **User Authentication**: Secure login/registration with role-based access
- **Admin Dashboard**: Comprehensive security monitoring and analytics
- **Cloud Storage**: Upload/download files with security validation

### User Roles
- **Customer**: Browse products, manage cart, place orders, upload files
- **Admin**: All customer features + security dashboard, user management, product management

## 🏗️ Architecture

### Backend (Python/Flask)
- Flask REST API with SQLite database
- Session-based authentication
- Rule-based threat detection engine
- Comprehensive logging system
- File upload/download handling

### Frontend (React)
- Modern React application with hooks
- React Router for navigation
- Context API for state management
- Responsive design with professional UI
- Real-time security feedback (admin only)

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

## 🚀 Installation & Setup

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the Flask server:
```bash
python app.py
```

The backend will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## 👤 Default Credentials

### Admin Account
- Username: `admin`
- Password: `Admin@123`
- Access: Full admin dashboard + all customer features

### Customer Account
- Username: `user`
- Password: `User@456`
- Access: Customer features only

## 🔒 Security Detection Rules

### Implemented Detection Rules

| Rule ID | Attack Type | Severity | Pattern |
|---------|-------------|----------|---------|
| R001 | SQL Injection - OR 1=1 | HIGH | OR logic bypass |
| R002 | SQL Injection - Admin Comment | HIGH | Admin with comment |
| R003 | SQL Injection - SQL Keywords | HIGH | SELECT, UNION, DROP, etc. |
| R004 | Blind SQL Injection | HIGH | Boolean-based |
| R005 | Blind SQL Injection - Functions | MEDIUM | SUBSTRING, EXISTS |
| R006 | Time-Based SQL Injection | HIGH | SLEEP, WAITFOR |
| R007 | Authentication Bypass | HIGH | OR 'a'='a' |
| R008 | Command Injection | HIGH | Shell command patterns |
| R009 | OS Command Chaining | HIGH | && or \|\| operators |
| R010 | Path Traversal | HIGH | ../ patterns |
| R011 | Path Traversal - Encoded | HIGH | URL encoded traversal |
| R012 | Path Traversal - Sensitive Files | HIGH | /etc/passwd, etc. |
| R013 | NoSQL Injection - $ne | HIGH | MongoDB operators |
| R014 | NoSQL Injection - $gt | MEDIUM | Comparison operators |
| R015 | NoSQL Injection - $or | HIGH | OR logic |
| R016 | LDAP Injection | HIGH | LDAP filter bypass |
| R017 | LDAP Injection - OR Filter | HIGH | OR-based bypass |
| R018 | XSS - Script Tag | HIGH | <script> tags |
| R019 | XSS - Image Event Handler | HIGH | onerror handlers |
| R020 | XSS - SVG Event Handler | HIGH | onload handlers |
| R021 | XSS - Encoded | MEDIUM | Encoded script tags |
| R022 | Special Character Abuse | MEDIUM | High ratio of special chars |
| R023 | Input Length Abuse | LOW | Extremely long inputs |
| R024 | Unicode/Encoding Abuse | MEDIUM | Non-ASCII characters |

## 🛡️ Brute Force Protection

### Progressive Blocking System
- **After 3 failed attempts**: 30 seconds block
- **After 6 failed attempts**: 1 minute block
- **After 9 failed attempts**: 5 minutes block
- **After 12 failed attempts**: 15 minutes block
- **After 15+ failed attempts**: 30 minutes block

### Features
- Per-IP tracking
- Automatic unblock after timeout
- Real-time countdown display
- Persistent across sessions

## 📊 Admin Dashboard Features

### Security Monitoring
- **Real-time Alerts**: Live feed of security events
- **Attack Statistics**: Distribution by type, severity, and field
- **Blocked IPs**: Active blocks with remaining time
- **Brute Force Events**: Failed login attempt tracking
- **High-Risk IPs**: IPs with multiple attack types
- **OWASP Mapping**: Categorization by OWASP Top 10

### System Statistics
- Total users registered
- Total orders placed
- Total revenue generated
- Product inventory status

### Activity Logs
- User login/logout events
- Product purchases
- File uploads/downloads
- Administrative actions

## 📁 Project Structure

```
ecommerce-platform/
├── backend/
│   ├── app.py                  # Main Flask application
│   ├── requirements.txt        # Python dependencies
│   ├── database/              # SQLite database
│   │   └── ecommerce.db
│   ├── uploads/               # User file uploads
│   └── security_logs.log      # Security event logs
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/        # Reusable components
    │   │   └── Navbar.js
    │   ├── pages/             # Page components
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Home.js
    │   │   ├── Products.js
    │   │   ├── ProductDetail.js
    │   │   ├── Cart.js
    │   │   ├── Orders.js
    │   │   ├── CloudStorage.js
    │   │   ├── Profile.js
    │   │   └── AdminDashboard.js
    │   ├── services/          # API services
    │   │   └── api.js
    │   ├── utils/             # Utilities
    │   │   └── AuthContext.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

## 🧪 Testing Security Features

### Test SQL Injection
Try logging in with:
- Username: `admin' OR '1'='1`
- Username: `admin'--`
- Username: `' OR 1=1--`

### Test XSS
Try in any input field:
- `<script>alert('XSS')</script>`
- `<img src=x onerror=alert('XSS')>`

### Test Path Traversal
Try uploading file with name:
- `../../../etc/passwd`
- `..\..\windows\system.ini`

### Test Command Injection
Try in username field:
- `; whoami`
- `| ls -la`
- `&& cat /etc/passwd`

### Test Brute Force
- Make 3+ failed login attempts
- Observe progressive blocking

## 🔧 Configuration

### Environment Variables (Backend)
```python
SECRET_KEY = 'your-secret-key-change-in-production'
DATABASE = 'database/ecommerce.db'
UPLOAD_FOLDER = 'uploads'
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
```

### Environment Variables (Frontend)
Create `.env` file in frontend directory:
```
REACT_APP_API_URL=http://localhost:5000
```

## 📝 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/admin/products` - Create product (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders

### Files
- `POST /api/files/upload` - Upload file
- `GET /api/files` - Get user files
- `GET /api/files/:id/download` - Download file
- `DELETE /api/files/:id` - Delete file

### Admin
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/activity-logs` - Get activity logs

## 🎓 Educational Purpose

This application is designed for educational purposes to demonstrate:
- Secure coding practices
- Input validation and sanitization
- Threat detection and prevention
- Security logging and monitoring
- User experience vs. security balance
- Role-based access control
- Session management
- File upload security

## ⚠️ Important Notes

- **Demo Mode**: No real payment processing
- **Educational Only**: Not production-ready
- **Security Logs**: All attacks are logged for learning
- **Generic Messages**: Users see generic errors, admins see details
- **Progressive Protection**: Automated escalation of security measures

## 🤝 Contributing

This is an educational project. Contributions that enhance security education are welcome.

## 📄 License

This project is for educational purposes only.

