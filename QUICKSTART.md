# 🚀 Quick Start Guide

## Instant Setup (Recommended)

Run this single command to start everything:

```bash
./start.sh
```

The script will:
1. Check for Python and Node.js
2. Install all dependencies automatically
3. Start the backend on http://localhost:5000
4. Start the frontend on http://localhost:3000
5. Open your browser automatically

Press `Ctrl+C` to stop both servers.

## Manual Setup

### Backend

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
```

Backend will run on: http://localhost:5000

### Frontend

```bash
cd frontend

# Install npm dependencies
npm install

# Start React development server
npm start
```

Frontend will run on: http://localhost:3000

## 🔐 Login Credentials

### Admin Account
- **Username:** `admin`
- **Password:** `Admin@123`
- **Access:** Full dashboard, security monitoring, all features

### Customer Account
- **Username:** `user`
- **Password:** `User@456`
- **Access:** Shopping, orders, file storage

## 🧪 Testing Security Features

### Try SQL Injection
In the login form, try:
- Username: `admin' OR '1'='1`
- Username: `admin'--`
- Username: `' OR 1=1--`

### Try XSS Attacks
In any input field:
- `<script>alert('XSS')</script>`
- `<img src=x onerror=alert('XSS')>`

### Try Command Injection
In username:
- `; whoami`
- `| ls`
- `&& cat /etc/passwd`

### Test Brute Force Protection
1. Make 3+ failed login attempts
2. Watch the progressive blocking system activate
3. See the countdown timer

## 📊 Admin Dashboard

Login as admin to access:
- Real-time security alerts
- Attack type distribution
- Blocked IP addresses
- Brute force attempt logs
- User activity monitoring
- OWASP Top 10 mapping

## 🛒 E-Commerce Features

### As a Customer:
1. Browse products by category
2. Search products
3. View product details
4. Add items to cart
5. Place orders
6. View order history
7. Upload/download files
8. Manage profile

### As an Admin:
- All customer features PLUS:
- Security dashboard
- User management
- Product management
- Activity logs
- Security analytics

## 🔒 Security Features in Action

### Input Validation
All inputs are validated for:
- SQL injection patterns
- XSS attempts
- Command injection
- Path traversal
- NoSQL injection
- LDAP injection
- Special character abuse
- Length abuse
- Unicode abuse

### Brute Force Protection
- Progressive blocking after 3 failed attempts
- Block durations: 30s → 1m → 5m → 15m → 30m
- Automatic IP unblocking
- Real-time countdown display

### Rate Limiting
- 20 requests per minute per IP
- Protects all endpoints
- Prevents DoS attacks

### Security Logging
All attacks are logged with:
- Timestamp
- IP address
- Attack type
- Rule matched
- OWASP category
- Severity level
- Field targeted

## 📁 File Upload

Upload files securely:
- Supported: PDF, images, documents, ZIP
- Maximum size: 10MB
- Filename validation
- Path traversal prevention
- XSS prevention in filenames

## 🎓 Educational Value

This platform demonstrates:
- Secure authentication
- Input validation & sanitization
- Threat detection & logging
- Role-based access control
- Session management
- Secure file handling
- Brute force protection
- Rate limiting
- Security monitoring

## ⚠️ Important Notes

- **Educational Purpose Only**
- No real payment processing
- Demo database (SQLite)
- Security logs in `backend/security_logs.log`
- Database at `backend/database/ecommerce.db`

## 🐛 Troubleshooting

### Backend won't start
```bash
cd backend
pip install --upgrade Flask Flask-CORS Werkzeug
python app.py
```

### Frontend won't start
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Port already in use
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Clear database
```bash
rm backend/database/ecommerce.db
# Database will be recreated on next start
```

## 📞 Support

Check the main README.md for comprehensive documentation.

## 🎉 Enjoy!

Your secure e-commerce platform is now ready to use and learn from!
