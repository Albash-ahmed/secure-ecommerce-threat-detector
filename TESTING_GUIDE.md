# 🚀 Deployment & Testing Guide

## Complete Testing Checklist

### Phase 1: Basic Setup ✅
```bash
□ Clone/download the project
□ Run ./start.sh
□ Verify backend starts on :5000
□ Verify frontend starts on :3000
□ Check browser auto-opens
```

### Phase 2: Security Testing 🛡️

#### Test 1: SQL Injection Detection
```
Login Form Tests:
□ Username: admin' OR '1'='1    → Should block
□ Username: admin'--            → Should block
□ Username: ' OR 1=1--          → Should block
□ Check admin dashboard shows attack logged
□ Verify OWASP category: A03:2021 - Injection
```

#### Test 2: XSS Detection
```
Product Search Tests:
□ Search: <script>alert('XSS')</script>     → Should block
□ Search: <img src=x onerror=alert(1)>      → Should block
□ Username: <svg onload=alert(1)>           → Should block
□ Verify attack logged with correct severity
```

#### Test 3: Command Injection
```
Username Field Tests:
□ Username: ; whoami          → Should block
□ Username: | ls              → Should block
□ Username: && cat /etc/passwd → Should block
□ Check Rule R008/R009 triggered
```

#### Test 4: Path Traversal
```
File Upload Tests:
□ Filename: ../../../etc/passwd        → Should block
□ Filename: ..\..\windows\system.ini   → Should block
□ Verify filename sanitization working
□ Check security log for Rule R010-R012
```

#### Test 5: Brute Force Protection
```
Progressive Blocking Test:
□ Attempt 1-2: Wrong password → Generic error
□ Attempt 3: Blocked for 30 seconds
□ Wait for countdown → Should unblock
□ Attempt 4-6: Blocked for 1 minute
□ Attempt 7-9: Blocked for 5 minutes
□ Check blocked_ips in dashboard
□ Verify block_count increments
```

#### Test 6: Rate Limiting
```
Rate Limit Test:
□ Make 20 requests in <1 minute → OK
□ 21st request → Should get 429 error
□ Wait 1 minute → Should reset
□ Verify in security logs
```

### Phase 3: E-Commerce Functionality 🛒

#### Test 7: Product Browsing
```
□ View all products
□ Filter by category (Electronics/Furniture)
□ Search for products
□ Click product card → View details
□ Verify stock badges display correctly
```

#### Test 8: Shopping Cart
```
□ Add product to cart
□ Increase quantity
□ Decrease quantity
□ Remove item
□ Check localStorage persistence
□ Verify total calculation
```

#### Test 9: Checkout & Orders
```
□ Place order with items in cart
□ Verify order created in database
□ Check stock decreased
□ View order history
□ Verify order details correct
□ Check activity logged
```

#### Test 10: File Upload/Download
```
Security Validation:
□ Upload valid file (PDF, image) → Success
□ Upload >10MB file → Should reject
□ Upload .exe file → Should reject
□ Upload with malicious filename → Should sanitize
□ Download file → Should work
□ Delete file → Should work
□ Verify all actions logged
```

### Phase 4: Admin Dashboard 📊

#### Test 11: Dashboard Statistics
```
□ Login as admin
□ View total security alerts
□ Check attack type distribution
□ Verify blocked IPs shown with countdown
□ Review login success/failure lists
□ Check real-time updates (every 5 seconds)
```

#### Test 12: Security Logs
```
□ Filter by severity (HIGH/MEDIUM/LOW)
□ Filter by field (username/password/email)
□ View OWASP categories
□ Check rule IDs displayed
□ Verify timestamps accurate
```

#### Test 13: User Management
```
□ View all users list
□ Check role assignments
□ Verify activity logs
□ Test admin-only access
```

### Phase 5: User Experience 🎨

#### Test 14: UI/UX
```
□ Responsive design on mobile
□ All buttons clickable
□ Forms validate properly
□ Loading spinners show
□ Success/error messages display
□ Countdown timers work
□ Icons render correctly
```

#### Test 15: Authentication Flow
```
□ Register new user
□ Login with new user
□ Logout
□ Re-login
□ Session persistence
□ Password visibility toggle
□ Remember failed attempts
```

## Attack Simulation Scripts

### Script 1: SQL Injection Attack
```python
import requests

# Multiple SQL injection attempts
attacks = [
    "admin' OR '1'='1",
    "admin'--",
    "' OR 1=1--",
    "admin' OR 'a'='a",
    "' UNION SELECT * FROM users--"
]

for attack in attacks:
    response = requests.post('http://localhost:5000/api/login', 
        json={'username': attack, 'password': 'test'})
    print(f"Attack: {attack[:30]}... Status: {response.status_code}")
```

### Script 2: Brute Force Attack
```python
import requests
import time

# Trigger progressive blocking
for i in range(10):
    response = requests.post('http://localhost:5000/api/login',
        json={'username': 'admin', 'password': f'wrong{i}'})
    print(f"Attempt {i+1}: {response.status_code}")
    
    if response.status_code == 429:
        data = response.json()
        print(f"BLOCKED: {data.get('remaining_time')} seconds remaining")
        time.sleep(data.get('remaining_time', 30) + 1)
```

### Script 3: Rate Limit Test
```python
import requests
from concurrent.futures import ThreadPoolExecutor

def make_request(i):
    response = requests.get('http://localhost:5000/api/products')
    return f"Request {i}: {response.status_code}"

# Send 25 concurrent requests
with ThreadPoolExecutor(max_workers=25) as executor:
    results = list(executor.map(make_request, range(25)))
    
for result in results:
    print(result)
```

## Expected Behaviors

### User Sees (Generic Messages):
```
✗ "Invalid input detected"
✗ "Too many attempts. Please wait before trying again."
✗ "Invalid credentials"
✗ "File upload failed"
✓ No technical details
✓ No security rule information
✓ Clean, professional messages
```

### Admin Dashboard Shows:
```
✓ Attack Type: "SQL Injection - OR 1=1"
✓ Rule ID: R001
✓ Severity: HIGH
✓ OWASP: A03:2021 - Injection
✓ IP Address: 127.0.0.1
✓ Timestamp: Exact time
✓ Field: username
✓ Complete attack pattern
```

### Security Log Contains:
```json
{
  "timestamp": "2026-02-09T12:34:56",
  "event": "SECURITY_ALERT",
  "ip_address": "127.0.0.1",
  "attack_type": "SQL Injection - OR 1=1",
  "rule_id": "R001",
  "severity": "HIGH",
  "owasp_category": "A03:2021 - Injection",
  "field": "username",
  "username_input": "admin' OR '1'='1"
}
```

## Performance Benchmarks

### Expected Response Times:
- Login: <200ms
- Product list: <100ms
- Cart update: <50ms
- File upload: <500ms (depends on size)
- Dashboard stats: <300ms

### Database Queries:
- Should use indexes for fast lookups
- JOIN operations should be optimized
- Session queries should be cached

## Deployment Checklist

### Development Environment ✅
```
□ SQLite database
□ Flask debug mode
□ React development server
□ Hot reloading enabled
□ Detailed error messages
```

### Production Environment (Future)
```
□ PostgreSQL/MySQL database
□ Gunicorn/uWSGI server
□ Nginx reverse proxy
□ React production build
□ HTTPS certificates
□ Environment variables
□ Logging to external service
□ Database backups
□ Monitoring setup
```

## Troubleshooting Guide

### Issue: Backend won't start
```bash
Solution 1: Check Python version
python3 --version  # Should be 3.8+

Solution 2: Reinstall dependencies
cd backend
rm -rf venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

Solution 3: Check port availability
lsof -ti:5000  # If shows PID, port is in use
kill -9 $(lsof -ti:5000)  # Kill process
```

### Issue: Frontend won't start
```bash
Solution 1: Clear cache
cd frontend
rm -rf node_modules package-lock.json
npm install

Solution 2: Check Node version
node --version  # Should be 14+

Solution 3: Use different port
PORT=3001 npm start
```

### Issue: CORS errors
```bash
Solution: Verify backend CORS config
- Check Flask-CORS is installed
- Verify withCredentials: true in frontend
- Ensure same domain for dev
```

### Issue: Session not persisting
```bash
Solution: Check browser settings
- Allow cookies from localhost
- Check sessionStorage in DevTools
- Verify Flask session configuration
```

### Issue: Files not uploading
```bash
Solution: Check permissions
mkdir -p backend/uploads
chmod 755 backend/uploads

Check file size:
- Max 10MB by default
- Increase in app.py if needed
```

## Security Verification

### Verify All Rules Active:
```bash
# Test each rule
grep "R001" backend/security_logs.log  # SQL Injection
grep "R008" backend/security_logs.log  # Command Injection
grep "R010" backend/security_logs.log  # Path Traversal
# ... etc for all 24 rules
```

### Verify Logging Working:
```bash
# Should see new entries
tail -f backend/security_logs.log

# Should have structure
cat backend/security_logs.log | grep "SECURITY_ALERT" | jq .
```

### Verify Database Integrity:
```bash
sqlite3 backend/database/ecommerce.db
.tables  # Should show all tables
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM activity_logs;
```

## Success Criteria

### Platform is Working If:
✅ All 24 security rules detect attacks
✅ Brute force protection blocks after 3 attempts
✅ Rate limiting stops after 20 requests/minute
✅ Admin dashboard shows real-time updates
✅ Products can be browsed and purchased
✅ Files can be uploaded and downloaded
✅ Users can register and login
✅ Security logs are created
✅ No console errors in browser
✅ All pages load correctly

### Platform is Ready for Demo If:
✅ All tests pass
✅ No critical bugs
✅ UI is responsive
✅ Messages are clear
✅ Performance is acceptable
✅ Security features visible
✅ Documentation complete

## Demo Presentation Flow

### 1. Introduction (2 min)
- Show landing page
- Explain security focus
- Show login screen

### 2. Attack Demonstration (5 min)
- Try SQL injection → Blocked
- Try XSS → Blocked
- Try brute force → Blocked with timer
- Show generic user messages

### 3. Admin Dashboard (5 min)
- Login as admin
- Show security alerts
- Explain OWASP mapping
- Show blocked IPs
- Filter attacks

### 4. E-Commerce Features (3 min)
- Browse products
- Add to cart
- Place order
- Upload file

### 5. Security Deep Dive (5 min)
- Open security logs file
- Show database structure
- Explain rule system
- Discuss future enhancements

## Congratulations! 🎉

You now have a fully integrated, production-quality educational platform that demonstrates:
- Real-world security practices
- Professional application architecture
- Modern web development
- Complete user experience

Use it to learn, teach, and showcase security best practices!
