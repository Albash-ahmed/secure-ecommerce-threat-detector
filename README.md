# Secure E-Commerce Platform with Threat Detection

A full-stack educational e-commerce application demonstrating professional security practices with real-time threat detection, brute-force protection, and comprehensive input validation.

## 🎯 Features

### Security (Backend)
- **24 Detection Rules** - SQL injection, XSS, command injection, path traversal, NoSQL/LDAP injection
- **Brute Force Protection** - Progressive IP blocking (30s → 30min)
- **Rate Limiting** - 20 requests/minute per IP
- **OWASP Mapping** - All threats mapped to OWASP Top 10
- **Comprehensive Logging** - Detailed security event logs
- **Generic User Messages** - No security details exposed to users

### E-Commerce Features
- Product catalog with search & filters
- Shopping cart & checkout
- Order history
- User authentication (Customer/Admin roles)
- Cloud file storage
- Responsive dark/light theme

### Admin Dashboard
- Real-time security monitoring
- Attack distribution analytics
- Blocked IP management
- Login activity tracking
- Brute force attempt logs
- Separate interface at `/admin`

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+

### Installation

**Windows:**
```bash
# 1. Setup (first time only)
1-setup.bat

# 2. Start servers
2-start-servers.bat
```

**Linux/Mac:**
```bash
# Backend
cd backend
pip install -r requirements.txt
python app.py

# Frontend (new terminal)
cd frontend
npm install
npm start
```

### Access
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Admin Dashboard:** http://localhost:3000/admin

## 🔐 Login Credentials

**Admin:**
- Username: `admin`
- Password: `Admin@123`

**Customer:**
- Username: `user`
- Password: `User@456`

## 📝 Registration Requirements

- **Email:** Must contain `@` and valid domain
- **Password:** 
  - 8+ characters
  - 1 uppercase letter
  - 1 lowercase letter
  - 1 number
  - 1 special character
- **Username:** 3+ characters, letters/numbers/underscores only

## 🛡️ Security Rules

| Rule ID | Attack Type | Severity |
|---------|-------------|----------|
| R001-R007 | SQL Injection | HIGH |
| R008-R009 | Command Injection | HIGH |
| R010-R012 | Path Traversal | HIGH |
| R013-R015 | NoSQL Injection | HIGH/MEDIUM |
| R016-R017 | LDAP Injection | HIGH |
| R018-R021 | XSS | HIGH/MEDIUM |
| R022 | Special Character Abuse | MEDIUM |
| R023 | Input Length Abuse | LOW |
| R024 | Unicode Abuse | MEDIUM |

## 🎨 Features

- ✅ Light/Dark theme toggle (bottom-right button)
- ✅ Real product images from Unsplash
- ✅ Star ratings
- ✅ Route protection (login required)
- ✅ Form validation with real-time feedback
- ✅ Responsive design

## 📂 Project Structure
```
├── backend/
│   ├── app.py              # Flask API with security
│   ├── requirements.txt
│   ├── database/           # SQLite
│   ├── uploads/            # User files
│   └── security_logs.log   # Security events
│
└── frontend/
    ├── src/
    │   ├── components/     # Navbar, ThemeToggle
    │   ├── pages/          # All pages
    │   ├── services/       # API client
    │   └── utils/          # Auth, Theme contexts
    └── package.json
```

## 🧪 Testing Security

Try these attacks in login form:
- SQL Injection: `admin' OR '1'='1`
- XSS: `<script>alert('XSS')</script>`
- Command Injection: `; whoami`

All blocked with generic message to user, detailed logs for admin.

## 🎓 Educational Purpose

Demonstrates:
- Secure authentication
- Input validation & sanitization
- Threat detection & logging
- Role-based access control
- Session management
- File upload security
- Brute force protection
- OWASP compliance

## ⚠️ Disclaimer

**Educational use only.** Not production-ready. Requires:
- HTTPS/TLS
- Database encryption
- CSRF protection
- Password reset functionality
- Two-factor authentication
- Advanced DDoS protection
- Security audit

## 📄 License

Educational purposes only.

## 🤝 Contributing

Pull requests welcome for educational enhancements.
