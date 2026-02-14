from flask import Flask, request, jsonify, session, send_file
from flask_cors import CORS
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import re
import json
import logging
import os
import hashlib
import sqlite3
from collections import defaultdict, Counter
from functools import wraps
import uuid

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
CORS(app, supports_credentials=True)

# Database setup
DATABASE = 'database/ecommerce.db'
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xlsx', 'zip'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

os.makedirs('database', exist_ok=True)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Configure logging
logging.basicConfig(
    filename='security_logs.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

# Disable Flask's default request logging
log = logging.getLogger('werkzeug')
log.setLevel(logging.ERROR)

# Security tracking
failed_attempts = defaultdict(list)
blocked_ips = {}
block_counts = defaultdict(int)
payload_history = defaultdict(list)
attack_stats = defaultdict(int)
high_risk_ips = set()
request_timestamps = defaultdict(list)

# OWASP Top 10 mapping
OWASP_MAPPING = {
    "SQL Injection": "A03:2021 - Injection",
    "Blind SQL Injection": "A03:2021 - Injection",
    "Time-Based SQL Injection": "A03:2021 - Injection",
    "Authentication Bypass": "A07:2021 - Identification and Authentication Failures",
    "Command Injection": "A03:2021 - Injection",
    "OS Command Chaining": "A03:2021 - Injection",
    "Path Traversal": "A01:2021 - Broken Access Control",
    "NoSQL Injection": "A03:2021 - Injection",
    "LDAP Injection": "A03:2021 - Injection",
    "XSS": "A03:2021 - Injection",
    "Special Character Abuse": "A03:2021 - Injection",
    "Input Length Abuse": "A04:2021 - Insecure Design",
    "Unicode/Encoding Abuse": "A03:2021 - Injection"
}

# Database initialization
def init_db():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'customer',
            security_question TEXT,
            security_answer TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Products table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            price REAL NOT NULL,
            category TEXT,
            stock INTEGER DEFAULT 0,
            image_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Orders table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Order items table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders (id),
            FOREIGN KEY (product_id) REFERENCES products (id)
        )
    ''')
    
    # User files table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            filename TEXT NOT NULL,
            original_filename TEXT NOT NULL,
            file_size INTEGER,
            upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Activity logs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            action TEXT NOT NULL,
            details TEXT,
            ip_address TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create default admin and sample user
    try:
        admin_hash = generate_password_hash('Admin@123')
        cursor.execute(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ('admin', 'admin@ecommerce.com', admin_hash, 'admin')
        )
        
        user_hash = generate_password_hash('User@456')
        cursor.execute(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ('user', 'user@ecommerce.com', user_hash, 'customer')
        )
    except sqlite3.IntegrityError:
        pass  # Users already exist
    
    # Add sample products with real stock images
    sample_products = [
        ('Laptop Pro 15"', 'High-performance laptop with 16GB RAM and 512GB SSD', 1299.99, 'Electronics', 25, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop'),
        ('Wireless Mouse', 'Ergonomic wireless mouse with precision tracking', 29.99, 'Electronics', 150, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop'),
        ('Office Chair', 'Comfortable ergonomic office chair with lumbar support', 249.99, 'Furniture', 30, 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&h=300&fit=crop'),
        ('Mechanical Keyboard', 'RGB backlit mechanical keyboard with tactile switches', 89.99, 'Electronics', 75, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=400&h=300&fit=crop'),
        ('USB-C Hub', '7-in-1 USB-C multiport adapter with HDMI and SD card reader', 49.99, 'Electronics', 100, 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=300&fit=crop'),
        ('Desk Lamp', 'LED desk lamp with adjustable brightness and color temperature', 39.99, 'Furniture', 60, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=300&fit=crop'),
        ('Noise Cancelling Headphones', 'Premium ANC headphones with 30-hour battery life', 299.99, 'Electronics', 40, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop'),
        ('Webcam HD', '1080p webcam for video calls with built-in microphone', 79.99, 'Electronics', 85, 'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=400&h=300&fit=crop'),
        ('Standing Desk', 'Adjustable height standing desk with electric motor', 449.99, 'Furniture', 15, 'https://images.unsplash.com/photo-1611269154421-4e27233ac5c7?w=400&h=300&fit=crop'),
        ('Monitor 27"', '4K UHD monitor with HDR and 144Hz refresh rate', 399.99, 'Electronics', 35, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop'),
    ]
    
    for product in sample_products:
        try:
            cursor.execute(
                'INSERT INTO products (name, description, price, category, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
                product
            )
        except sqlite3.IntegrityError:
            pass
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_db()


class ThreatDetector:
    """Enhanced rule-based threat detection system"""
    
    @staticmethod
    def detect_sql_injection(input_str):
        patterns = [
            ("R001", r"('|\")?\s*(or|OR|Or)\s+('|\")?\d+('|\")?\s*=\s*('|\")?\d+('|\")?\s*(--|#|/\*)", "SQL Injection - OR 1=1", "HIGH"),
            ("R002", r"admin('|\")?\s*(--|#)", "SQL Injection - Admin Comment", "HIGH"),
            ("R003", r"(select|union|drop|insert|delete|update)\s+", "SQL Injection - SQL Keywords", "HIGH"),
            ("R004", r"('|\")?\s*(and|AND|And)\s+\d+=\d+\s*(--|#)", "Blind SQL Injection", "HIGH"),
            ("R005", r"(substring|exists|select\s+\*)", "Blind SQL Injection - Functions", "MEDIUM"),
            ("R006", r"(sleep|waitfor|pg_sleep)\s*\(", "Time-Based SQL Injection", "HIGH"),
            ("R007", r"('|\")?\s*(or|OR)\s+('|\")?(a|1)('|\")?\s*=\s*('|\")?(a|1)('|\")?\s*(--|#)?", "Authentication Bypass", "HIGH"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_command_injection(input_str):
        patterns = [
            ("R008", r"[;|&]+\s*(whoami|id|ls|cat|ping|uname)", "Command Injection", "HIGH"),
            ("R009", r"(&&|\|\|)\s*(whoami|id|ls)", "OS Command Chaining", "HIGH"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_path_traversal(input_str):
        patterns = [
            ("R010", r"\.\.[/\\]", "Path Traversal", "HIGH"),
            ("R011", r"\.\.(%2f|%2F|%5c|%5C)", "Path Traversal - Encoded", "HIGH"),
            ("R012", r"(etc/passwd|windows/system\.ini)", "Path Traversal - Sensitive Files", "HIGH"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_nosql_injection(input_str):
        patterns = [
            ("R013", r"\{\s*['\"]?\$ne['\"]?\s*:", "NoSQL Injection - $ne", "HIGH"),
            ("R014", r"\{\s*['\"]?\$gt['\"]?\s*:", "NoSQL Injection - $gt", "MEDIUM"),
            ("R015", r"\$or\s*:", "NoSQL Injection - $or", "HIGH"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_ldap_injection(input_str):
        patterns = [
            ("R016", r"\*\)\(uid=\*", "LDAP Injection", "HIGH"),
            ("R017", r"\(\|\(uid=\*\)\)", "LDAP Injection - OR Filter", "HIGH"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_xss(input_str):
        patterns = [
            ("R018", r"<script[^>]*>", "XSS - Script Tag", "HIGH"),
            ("R019", r"<img[^>]*onerror\s*=", "XSS - Image Event Handler", "HIGH"),
            ("R020", r"<svg[^>]*onload\s*=", "XSS - SVG Event Handler", "HIGH"),
            ("R021", r"(%3C|&#x3C;|&lt;)script", "XSS - Encoded", "MEDIUM"),
        ]
        
        for rule_id, pattern, name, severity in patterns:
            if re.search(pattern, input_str, re.IGNORECASE):
                return True, name, pattern, rule_id, severity
        return False, None, None, None, None
    
    @staticmethod
    def detect_special_char_abuse(input_str):
        special_chars = sum(1 for c in input_str if c in "'\"`;--#<>@!$%^&*|")
        if len(input_str) > 0 and special_chars / len(input_str) > 0.3:
            return True, "Special Character Abuse", "High special char ratio", "R022", "MEDIUM"
        return False, None, None, None, None
    
    @staticmethod
    def detect_length_abuse(input_str):
        if len(input_str) > 1000:
            return True, "Input Length Abuse", f"Length: {len(input_str)}", "R023", "LOW"
        return False, None, None, None, None
    
    @staticmethod
    def detect_unicode_abuse(input_str):
        if any(ord(c) > 127 for c in input_str):
            non_ascii = sum(1 for c in input_str if ord(c) > 127)
            if non_ascii > 3:
                return True, "Unicode/Encoding Abuse", "Non-ASCII characters detected", "R024", "MEDIUM"
        return False, None, None, None, None


def get_payload_hash(payload):
    """Generate hash for payload similarity detection"""
    return hashlib.md5(payload.encode()).hexdigest()


def check_payload_similarity(ip, payload):
    """Check if similar payload was submitted before"""
    payload_hash = get_payload_hash(payload)
    
    if payload_hash in payload_history[ip]:
        return True
    
    payload_history[ip].append(payload_hash)
    if len(payload_history[ip]) > 10:
        payload_history[ip] = payload_history[ip][-10:]
    
    return False


def check_rate_limit(ip):
    """Check if IP exceeds rate limit (20 requests per minute)"""
    current_time = datetime.now()
    window_start = current_time - timedelta(minutes=1)
    
    request_timestamps[ip] = [t for t in request_timestamps[ip] if t > window_start]
    request_timestamps[ip].append(current_time)
    
    if len(request_timestamps[ip]) > 20:
        return True, len(request_timestamps[ip])
    
    return False, len(request_timestamps[ip])


def log_security_event(ip, username, password, attack_type, rule_matched, field, endpoint, rule_id, severity):
    """Log detailed security event"""
    owasp_category = OWASP_MAPPING.get(attack_type.split(' - ')[0], "N/A")
    attack_stats[attack_type] += 1
    
    log_data = {
        'timestamp': datetime.now().isoformat(),
        'event': 'SECURITY_ALERT',
        'ip_address': ip,
        'endpoint': endpoint,
        'field': field,
        'attack_type': attack_type,
        'rule_id': rule_id,
        'rule_matched': rule_matched,
        'severity': severity,
        'owasp_category': owasp_category,
        'username_input': username if field == 'username' else None,
        'password_input': '***REDACTED***' if field == 'password' else None
    }
    
    logging.warning(f"SECURITY ALERT: {json.dumps(log_data)}")
    
    # Mark as high-risk IP after 3 different attack types
    if len(set([a for a in attack_stats.keys() if ip in str(a)])) >= 3:
        high_risk_ips.add(ip)


def validate_input(input_str, field_name, ip, endpoint):
    """Comprehensive input validation"""
    if not input_str:
        return True, None
    
    detection_methods = [
        ThreatDetector.detect_sql_injection,
        ThreatDetector.detect_command_injection,
        ThreatDetector.detect_path_traversal,
        ThreatDetector.detect_nosql_injection,
        ThreatDetector.detect_ldap_injection,
        ThreatDetector.detect_xss,
        ThreatDetector.detect_special_char_abuse,
        ThreatDetector.detect_length_abuse,
        ThreatDetector.detect_unicode_abuse
    ]
    
    for method in detection_methods:
        is_threat, attack_type, pattern, rule_id, severity = method(input_str)
        if is_threat:
            log_security_event(ip, input_str if field_name == 'username' else '', 
                             input_str if field_name == 'password' else '',
                             attack_type, pattern, field_name, endpoint, rule_id, severity)
            return False, attack_type
    
    return True, None


def is_ip_blocked(ip):
    """Check if IP is currently blocked"""
    if ip in blocked_ips:
        if datetime.now() < blocked_ips[ip]:
            remaining = (blocked_ips[ip] - datetime.now()).seconds
            return True, remaining
        else:
            del blocked_ips[ip]
    return False, 0


def record_failed_attempt(ip, username):
    """Record failed login attempt and apply progressive blocking"""
    current_time = datetime.now()
    window_start = current_time - timedelta(minutes=5)
    
    failed_attempts[ip] = [t for t in failed_attempts[ip] if t > window_start]
    failed_attempts[ip].append(current_time)
    
    if len(failed_attempts[ip]) >= 3:
        block_counts[ip] += 1
        block_number = block_counts[ip]
        
        # Progressive blocking: 30s, 1min, 5min, 15min, 30min
        durations = [30, 60, 300, 900, 1800]
        duration = durations[min(block_number - 1, len(durations) - 1)]
        
        blocked_ips[ip] = datetime.now() + timedelta(seconds=duration)
        
        log_data = {
            'timestamp': datetime.now().isoformat(),
            'event': 'BRUTE_FORCE',
            'ip_address': ip,
            'failed_attempts': len(failed_attempts[ip]),
            'block_number': block_number,
            'block_duration_seconds': duration,
            'username_attempted': username
        }
        logging.warning(f"BRUTE FORCE DETECTED: {json.dumps(log_data)}")
        
        return True, duration
    
    return False, 0


def log_activity(user_id, action, details, ip):
    """Log user activity"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
        (user_id, action, details, ip)
    )
    conn.commit()
    conn.close()


def login_required(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function


def admin_required(f):
    """Decorator to require admin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Authentication required'}), 401
        
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute('SELECT role FROM users WHERE id = ?', (session['user_id'],))
        user = cursor.fetchone()
        conn.close()
        
        if not user or user[0] != 'admin':
            return jsonify({'success': False, 'message': 'Admin access required'}), 403
        
        return f(*args, **kwargs)
    return decorated_function


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# ============== AUTHENTICATION ROUTES ==============

@app.route('/api/register', methods=['POST'])
def register():
    """User registration with security validation"""
    ip = request.remote_addr
    data = request.get_json()
    
    # Rate limiting
    rate_limited, count = check_rate_limit(ip)
    if rate_limited:
        return jsonify({'success': False, 'message': 'Too many requests'}), 429
    
    # IP blocking
    blocked, duration = is_ip_blocked(ip)
    if blocked:
        return jsonify({
            'success': False,
            'message': 'Too many attempts. Please wait.',
            'remaining_time': duration
        }), 429
    
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    security_question = data.get('security_question', '').strip()
    security_answer = data.get('security_answer', '').strip()
    
    # Validate inputs
    for field, value in [('username', username), ('email', email), ('password', password)]:
        valid, attack_type = validate_input(value, field, ip, '/api/register')
        if not valid:
            return jsonify({'success': False, 'message': 'Invalid input detected'}), 400
    
    # Email validation
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, email):
        return jsonify({'success': False, 'message': 'Invalid email format'}), 400
    
    # Password strength
    if len(password) < 8:
        return jsonify({'success': False, 'message': 'Password must be at least 8 characters'}), 400
    
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        password_hash = generate_password_hash(password)
        cursor.execute(
            'INSERT INTO users (username, email, password_hash, security_question, security_answer) VALUES (?, ?, ?, ?, ?)',
            (username, email, password_hash, security_question, security_answer)
        )
        conn.commit()
        
        user_id = cursor.lastrowid
        log_activity(user_id, 'REGISTER', 'User registered', ip)
        
        conn.close()
        
        logging.info(f"REGISTRATION SUCCESS: {json.dumps({'username': username, 'email': email, 'ip': ip})}")
        
        return jsonify({'success': True, 'message': 'Registration successful'}), 201
        
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'message': 'Username or email already exists'}), 400
    except Exception as e:
        logging.error(f"Registration error: {str(e)}")
        return jsonify({'success': False, 'message': 'Registration failed'}), 500


@app.route('/api/login', methods=['POST'])
def login():
    """User login with security validation"""
    ip = request.remote_addr
    data = request.get_json()
    
    # Rate limiting
    rate_limited, count = check_rate_limit(ip)
    if rate_limited:
        return jsonify({'success': False, 'message': 'Too many requests'}), 429
    
    # IP blocking
    blocked, duration = is_ip_blocked(ip)
    if blocked:
        return jsonify({
            'success': False,
            'message': 'Too many attempts. Please wait.',
            'blocked': True,
            'remaining_time': duration
        }), 429
    
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    # Validate inputs
    for field, value in [('username', username), ('password', password)]:
        valid, attack_type = validate_input(value, field, ip, '/api/login')
        if not valid:
            blocked, duration = record_failed_attempt(ip, username)
            if blocked:
                return jsonify({
                    'success': False,
                    'message': 'Too many attempts. Please wait.',
                    'blocked': True,
                    'remaining_time': duration
                }), 429
            return jsonify({'success': False, 'message': 'Invalid input detected'}), 400
    
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute('SELECT id, password_hash, role FROM users WHERE username = ?', (username,))
        user = cursor.fetchone()
        conn.close()
        
        if user and check_password_hash(user[1], password):
            # Clear failed attempts
            if ip in failed_attempts:
                failed_attempts[ip] = []
            
            session['user_id'] = user[0]
            session['username'] = username
            session['role'] = user[2]
            
            log_activity(user[0], 'LOGIN', 'User logged in', ip)
            
            logging.info(f"LOGIN SUCCESS: {json.dumps({'username': username, 'role': user[2], 'ip': ip})}")
            
            return jsonify({
                'success': True,
                'message': 'Login successful',
                'user': {'username': username, 'role': user[2]}
            }), 200
        else:
            blocked, duration = record_failed_attempt(ip, username)
            
            logging.info(f"LOGIN FAILED: {json.dumps({'username': username, 'ip': ip})}")
            
            if blocked:
                return jsonify({
                    'success': False,
                    'message': 'Too many attempts. Please wait.',
                    'blocked': True,
                    'remaining_time': duration
                }), 429
            
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
            
    except Exception as e:
        logging.error(f"Login error: {str(e)}")
        return jsonify({'success': False, 'message': 'Login failed'}), 500


@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    """User logout"""
    user_id = session.get('user_id')
    ip = request.remote_addr
    
    log_activity(user_id, 'LOGOUT', 'User logged out', ip)
    session.clear()
    
    return jsonify({'success': True, 'message': 'Logged out successfully'}), 200


@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    """Password recovery (demo mode - doesn't send actual email)"""
    ip = request.remote_addr
    data = request.get_json()
    
    email = data.get('email', '').strip()
    
    valid, attack_type = validate_input(email, 'email', ip, '/api/forgot-password')
    if not valid:
        return jsonify({'success': False, 'message': 'Invalid input detected'}), 400
    
    # In production, you would send an actual email
    # For demo, just return success
    return jsonify({
        'success': True,
        'message': 'If the email exists, password reset instructions have been sent'
    }), 200


# ============== PRODUCT ROUTES ==============

@app.route('/api/products', methods=['GET'])
def get_products():
    """Get all products"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        category = request.args.get('category')
        search = request.args.get('search')
        
        query = 'SELECT * FROM products WHERE 1=1'
        params = []
        
        if category:
            query += ' AND category = ?'
            params.append(category)
        
        if search:
            query += ' AND (name LIKE ? OR description LIKE ?)'
            params.extend([f'%{search}%', f'%{search}%'])
        
        query += ' ORDER BY created_at DESC'
        
        cursor.execute(query, params)
        products = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return jsonify({'success': True, 'products': products}), 200
        
    except Exception as e:
        logging.error(f"Get products error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch products'}), 500


@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get single product"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM products WHERE id = ?', (product_id,))
        product = cursor.fetchone()
        conn.close()
        
        if product:
            return jsonify({'success': True, 'product': dict(product)}), 200
        else:
            return jsonify({'success': False, 'message': 'Product not found'}), 404
            
    except Exception as e:
        logging.error(f"Get product error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch product'}), 500


@app.route('/api/admin/products', methods=['POST'])
@admin_required
def create_product():
    """Create new product (admin only)"""
    ip = request.remote_addr
    data = request.get_json()
    
    name = data.get('name', '').strip()
    description = data.get('description', '').strip()
    price = data.get('price', 0)
    category = data.get('category', '').strip()
    stock = data.get('stock', 0)
    image_url = data.get('image_url', '').strip()
    
    # Validate inputs
    for field, value in [('name', name), ('description', description), ('category', category)]:
        valid, attack_type = validate_input(str(value), field, ip, '/api/admin/products')
        if not valid:
            return jsonify({'success': False, 'message': 'Invalid input detected'}), 400
    
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO products (name, description, price, category, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
            (name, description, price, category, stock, image_url)
        )
        conn.commit()
        product_id = cursor.lastrowid
        conn.close()
        
        log_activity(session['user_id'], 'CREATE_PRODUCT', f'Created product: {name}', ip)
        
        return jsonify({'success': True, 'product_id': product_id}), 201
        
    except Exception as e:
        logging.error(f"Create product error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to create product'}), 500


# ============== CART & ORDERS ROUTES ==============

@app.route('/api/orders', methods=['POST'])
@login_required
def create_order():
    """Create new order"""
    ip = request.remote_addr
    data = request.get_json()
    
    cart_items = data.get('items', [])
    
    if not cart_items:
        return jsonify({'success': False, 'message': 'Cart is empty'}), 400
    
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        # Calculate total and validate products
        total = 0
        order_items = []
        
        for item in cart_items:
            product_id = item.get('product_id')
            quantity = item.get('quantity', 1)
            
            cursor.execute('SELECT price, stock FROM products WHERE id = ?', (product_id,))
            product = cursor.fetchone()
            
            if not product:
                conn.close()
                return jsonify({'success': False, 'message': f'Product {product_id} not found'}), 404
            
            if product[1] < quantity:
                conn.close()
                return jsonify({'success': False, 'message': f'Insufficient stock for product {product_id}'}), 400
            
            total += product[0] * quantity
            order_items.append((product_id, quantity, product[0]))
        
        # Create order
        cursor.execute(
            'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)',
            (session['user_id'], total, 'completed')
        )
        order_id = cursor.lastrowid
        
        # Add order items and update stock
        for product_id, quantity, price in order_items:
            cursor.execute(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                (order_id, product_id, quantity, price)
            )
            cursor.execute(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                (quantity, product_id)
            )
        
        conn.commit()
        conn.close()
        
        log_activity(session['user_id'], 'CREATE_ORDER', f'Order #{order_id} - Total: ${total}', ip)
        
        return jsonify({
            'success': True,
            'order_id': order_id,
            'total': total,
            'message': 'Order placed successfully'
        }), 201
        
    except Exception as e:
        logging.error(f"Create order error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to create order'}), 500


@app.route('/api/orders', methods=['GET'])
@login_required
def get_orders():
    """Get user's orders"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT o.id, o.total, o.status, o.created_at,
                   GROUP_CONCAT(p.name || ' (x' || oi.quantity || ')') as items
            FROM orders o
            LEFT JOIN order_items oi ON o.id = oi.order_id
            LEFT JOIN products p ON oi.product_id = p.id
            WHERE o.user_id = ?
            GROUP BY o.id
            ORDER BY o.created_at DESC
        ''', (session['user_id'],))
        
        orders = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return jsonify({'success': True, 'orders': orders}), 200
        
    except Exception as e:
        logging.error(f"Get orders error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch orders'}), 500


# ============== FILE UPLOAD/DOWNLOAD ROUTES ==============

@app.route('/api/files/upload', methods=['POST'])
@login_required
def upload_file():
    """Upload file with security validation"""
    ip = request.remote_addr
    
    # Rate limiting for uploads
    rate_limited, count = check_rate_limit(ip)
    if rate_limited:
        return jsonify({'success': False, 'message': 'Too many upload requests'}), 429
    
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'}), 400
    
    # Validate filename
    original_filename = secure_filename(file.filename)
    valid, attack_type = validate_input(original_filename, 'filename', ip, '/api/files/upload')
    if not valid:
        return jsonify({'success': False, 'message': 'Invalid filename detected'}), 400
    
    if not allowed_file(original_filename):
        return jsonify({'success': False, 'message': 'File type not allowed'}), 400
    
    try:
        # Read file to check size
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({'success': False, 'message': f'File too large. Maximum size is {MAX_FILE_SIZE / 1024 / 1024}MB'}), 400
        
        # Generate unique filename
        unique_filename = f"{uuid.uuid4()}_{original_filename}"
        filepath = os.path.join(UPLOAD_FOLDER, unique_filename)
        
        file.save(filepath)
        
        # Save to database
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO user_files (user_id, filename, original_filename, file_size) VALUES (?, ?, ?, ?)',
            (session['user_id'], unique_filename, original_filename, file_size)
        )
        conn.commit()
        file_id = cursor.lastrowid
        conn.close()
        
        log_activity(session['user_id'], 'UPLOAD_FILE', f'Uploaded: {original_filename}', ip)
        
        return jsonify({
            'success': True,
            'file_id': file_id,
            'filename': original_filename,
            'size': file_size
        }), 201
        
    except Exception as e:
        logging.error(f"File upload error: {str(e)}")
        return jsonify({'success': False, 'message': 'File upload failed'}), 500


@app.route('/api/files', methods=['GET'])
@login_required
def get_files():
    """Get user's uploaded files"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute(
            'SELECT id, original_filename, file_size, upload_date FROM user_files WHERE user_id = ? ORDER BY upload_date DESC',
            (session['user_id'],)
        )
        files = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return jsonify({'success': True, 'files': files}), 200
        
    except Exception as e:
        logging.error(f"Get files error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch files'}), 500


@app.route('/api/files/<int:file_id>/download', methods=['GET'])
@login_required
def download_file(file_id):
    """Download file"""
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute(
            'SELECT filename, original_filename FROM user_files WHERE id = ? AND user_id = ?',
            (file_id, session['user_id'])
        )
        file_data = cursor.fetchone()
        conn.close()
        
        if not file_data:
            return jsonify({'success': False, 'message': 'File not found'}), 404
        
        filepath = os.path.join(UPLOAD_FOLDER, file_data[0])
        
        if not os.path.exists(filepath):
            return jsonify({'success': False, 'message': 'File not found on server'}), 404
        
        log_activity(session['user_id'], 'DOWNLOAD_FILE', f'Downloaded: {file_data[1]}', request.remote_addr)
        
        return send_file(filepath, as_attachment=True, download_name=file_data[1])
        
    except Exception as e:
        logging.error(f"File download error: {str(e)}")
        return jsonify({'success': False, 'message': 'File download failed'}), 500


@app.route('/api/files/<int:file_id>', methods=['DELETE'])
@login_required
def delete_file(file_id):
    """Delete file"""
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        cursor.execute(
            'SELECT filename, original_filename FROM user_files WHERE id = ? AND user_id = ?',
            (file_id, session['user_id'])
        )
        file_data = cursor.fetchone()
        
        if not file_data:
            conn.close()
            return jsonify({'success': False, 'message': 'File not found'}), 404
        
        filepath = os.path.join(UPLOAD_FOLDER, file_data[0])
        
        if os.path.exists(filepath):
            os.remove(filepath)
        
        cursor.execute('DELETE FROM user_files WHERE id = ?', (file_id,))
        conn.commit()
        conn.close()
        
        log_activity(session['user_id'], 'DELETE_FILE', f'Deleted: {file_data[1]}', request.remote_addr)
        
        return jsonify({'success': True, 'message': 'File deleted'}), 200
        
    except Exception as e:
        logging.error(f"File delete error: {str(e)}")
        return jsonify({'success': False, 'message': 'File deletion failed'}), 500


# ============== ADMIN ROUTES ==============

@app.route('/api/admin/dashboard/stats', methods=['GET'])
@admin_required
def admin_dashboard_stats():
    """Get admin dashboard statistics"""
    try:
        # Read logs
        security_alerts = []
        brute_force_events = []
        login_success = []
        login_failed = []
        
        try:
            with open('security_logs.log', 'r') as f:
                logs = f.readlines()
            
            for line in logs:
                if 'SECURITY ALERT:' in line:
                    try:
                        json_str = line.split('SECURITY ALERT: ')[1]
                        alert = json.loads(json_str)
                        security_alerts.append(alert)
                    except:
                        continue
                elif 'BRUTE FORCE DETECTED:' in line:
                    try:
                        json_str = line.split('BRUTE FORCE DETECTED: ')[1]
                        bf_event = json.loads(json_str)
                        brute_force_events.append(bf_event)
                    except:
                        continue
                elif 'LOGIN SUCCESS:' in line:
                    try:
                        json_str = line.split('LOGIN SUCCESS: ')[1]
                        success = json.loads(json_str)
                        login_success.append(success)
                    except:
                        continue
                elif 'LOGIN FAILED:' in line:
                    try:
                        json_str = line.split('LOGIN FAILED: ')[1]
                        failed = json.loads(json_str)
                        login_failed.append(failed)
                    except:
                        continue
        except FileNotFoundError:
            pass
        
        # Calculate statistics
        attack_type_counts = Counter([a['attack_type'] for a in security_alerts])
        severity_counts = Counter([a['severity'] for a in security_alerts])
        field_counts = Counter([a['field'] for a in security_alerts])
        
        most_common_attack = attack_type_counts.most_common(1)[0] if attack_type_counts else ("None", 0)
        
        # Get blocked IPs
        blocked_ip_list = []
        current_time = datetime.now()
        for ip, block_end in blocked_ips.items():
            if current_time < block_end:
                remaining = (block_end - current_time).seconds
                blocked_ip_list.append({
                    'ip': ip,
                    'remaining_seconds': remaining,
                    'block_count': block_counts.get(ip, 1)
                })
        
        # Get database stats
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) FROM users')
        total_users = cursor.fetchone()[0]
        
        cursor.execute('SELECT COUNT(*) FROM orders')
        total_orders = cursor.fetchone()[0]
        
        cursor.execute('SELECT COUNT(*) FROM products')
        total_products = cursor.fetchone()[0]
        
        cursor.execute('SELECT SUM(total) FROM orders')
        total_revenue = cursor.fetchone()[0] or 0
        
        conn.close()
        
        return jsonify({
            'total_attempts': len(security_alerts),
            'attack_types': dict(attack_type_counts),
            'severity_distribution': dict(severity_counts),
            'field_distribution': dict(field_counts),
            'most_common_attack': most_common_attack[0],
            'most_common_attack_count': most_common_attack[1],
            'recent_alerts': security_alerts[-20:][::-1],
            'brute_force_events': brute_force_events[-10:][::-1],
            'blocked_ips': blocked_ip_list,
            'high_risk_ips': list(high_risk_ips),
            'login_success': login_success[-20:][::-1],
            'login_failed': login_failed[-20:][::-1],
            'total_users': total_users,
            'total_orders': total_orders,
            'total_products': total_products,
            'total_revenue': total_revenue
        }), 200
        
    except Exception as e:
        logging.error(f"Dashboard stats error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch stats'}), 500


@app.route('/api/admin/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users (admin only)"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC')
        users = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return jsonify({'success': True, 'users': users}), 200
        
    except Exception as e:
        logging.error(f"Get users error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch users'}), 500


@app.route('/api/admin/activity-logs', methods=['GET'])
@admin_required
def get_activity_logs():
    """Get activity logs (admin only)"""
    try:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('''
            SELECT al.*, u.username 
            FROM activity_logs al
            LEFT JOIN users u ON al.user_id = u.id
            ORDER BY al.timestamp DESC
            LIMIT 100
        ''')
        logs = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return jsonify({'success': True, 'logs': logs}), 200
        
    except Exception as e:
        logging.error(f"Get activity logs error: {str(e)}")
        return jsonify({'success': False, 'message': 'Failed to fetch logs'}), 500


# ============== HEALTH CHECK ==============

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'success': True, 'status': 'healthy'}), 200


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
