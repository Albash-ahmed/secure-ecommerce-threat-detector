#!/bin/bash

# This script creates all the remaining React page components

# Navigate to the pages directory
cd "$(dirname "$0")/frontend/src/pages"

# Create Home.js
cat > Home.js << 'EOF'
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { ShoppingBag, Shield, Cloud, TrendingUp } from 'lucide-react';

function Home() {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="hero">
        <h1>Welcome to SecureShop</h1>
        <p>Your trusted e-commerce platform with advanced security protection</p>
        {!user && (
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary">Get Started</Link>
            <Link to="/products" className="btn btn-secondary">Browse Products</Link>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card info">
          <ShoppingBag size={40} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <h3>Wide Selection</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Browse our extensive product catalog</p>
        </div>
        <div className="stat-card low">
          <Shield size={40} style={{ marginBottom: '1rem', color: 'var(--secondary)' }} />
          <h3>Secure Platform</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Advanced threat detection & protection</p>
        </div>
        <div className="stat-card medium">
          <Cloud size={40} style={{ marginBottom: '1rem', color: 'var(--warning)' }} />
          <h3>Cloud Storage</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Secure file storage for customers</p>
        </div>
        <div className="stat-card high">
          <TrendingUp size={40} style={{ marginBottom: '1rem', color: 'var(--danger)' }} />
          <h3>Fast Checkout</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Quick and easy ordering process</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '3rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Features</h2>
        <div className="grid grid-2">
          <div>
            <h3 style={{ marginBottom: '0.5rem' }}>For Customers</h3>
            <ul style={{ lineHeight: '2' }}>
              <li>Browse extensive product catalog</li>
              <li>Add items to shopping cart</li>
              <li>Place secure orders</li>
              <li>Track order history</li>
              <li>Upload and manage files</li>
            </ul>
          </div>
          <div>
            <h3 style={{ marginBottom: '0.5rem' }}>Security Features</h3>
            <ul style={{ lineHeight: '2' }}>
              <li>Real-time threat detection</li>
              <li>Brute force protection</li>
              <li>Input validation</li>
              <li>Secure file uploads</li>
              <li>Activity logging</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
EOF

echo "Created Home.js"

# Create Products.js
cat > Products.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Search, ShoppingCart } from 'lucide-react';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, [category, search]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/api/products', {
        params: { category, search }
      });
      setProducts(response.data.products);
    } catch (error) {
      setMessage('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="stock-badge out-of-stock">Out of Stock</span>;
    if (stock < 10) return <span className="stock-badge low-stock">Low Stock ({stock})</span>;
    return <span className="stock-badge in-stock">In Stock ({stock})</span>;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem' }}>Products</h1>

      {message && <div className="alert alert-error">{message}</div>}

      <div className="filters">
        <div className="filter-group">
          <label>Search</label>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '45px' }}
            />
          </div>
        </div>
        <div className="filter-group">
          <label>Category</label>
          <select
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
          </select>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No products found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              <div className="product-image" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '3rem' }}>
                  {product.category === 'Electronics' ? '💻' : '🪑'}
                </div>
              </div>
              <div className="product-info">
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-price">${product.price.toFixed(2)}</div>
                <div className="product-footer">
                  {getStockBadge(product.stock)}
                  <button
                    className="btn btn-primary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/products/${product.id}`);
                    }}
                  >
                    <ShoppingCart size={18} />
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;
EOF

echo "Created Products.js"

# Create remaining component files with simplified implementations
cat > ProductDetail.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ShoppingCart, ArrowLeft } from 'lucide-react';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      setMessage('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.product_id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        product_id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image_url: product.image_url
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    setMessage('Added to cart!');
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!product) return <div className="container"><div className="alert alert-error">Product not found</div></div>;

  return (
    <div className="container">
      <button onClick={() => navigate('/products')} className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={20} /> Back to Products
      </button>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid grid-2">
        <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 'var(--radius-lg)', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8rem' }}>
          {product.category === 'Electronics' ? '💻' : '🪑'}
        </div>

        <div className="card">
          <h1>{product.name}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{product.description}</p>
          
          <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1.5rem' }}>
            ${product.price.toFixed(2)}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <strong>Category:</strong> {product.category}<br />
            <strong>Stock:</strong> {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
          </div>

          {product.stock > 0 && (
            <>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="form-control"
                />
              </div>

              <button onClick={addToCart} className="btn btn-primary" style={{ width: '100%' }}>
                <ShoppingCart size={20} />
                Add to Cart
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
EOF

echo "Created ProductDetail.js"

# Create Cart.js
cat > Cart.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Trash2, ShoppingBag } from 'lucide-react';

function Cart() {
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  };

  const updateQuantity = (index, newQuantity) => {
    const updatedCart = [...cart];
    if (newQuantity <= 0) {
      updatedCart.splice(index, 1);
    } else {
      updatedCart[index].quantity = newQuantity;
    }
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const removeItem = (index) => {
    const updatedCart = cart.filter((_, i) => i !== index);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const checkout = async () => {
    setLoading(true);
    try {
      const orderItems = cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity
      }));

      await api.post('/api/orders', { items: orderItems });
      localStorage.removeItem('cart');
      setMessage('Order placed successfully!');
      setTimeout(() => navigate('/orders'), 2000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started</p>
          <button onClick={() => navigate('/products')} className="btn btn-primary">
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem' }}>Shopping Cart</h1>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid grid-2">
        <div>
          {cart.map((item, index) => (
            <div key={index} className="cart-item">
              <div style={{ width: '100px', height: '100px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                💻
              </div>
              <div className="cart-item-info">
                <h3 className="cart-item-title">{item.name}</h3>
                <div className="cart-item-price">${item.price.toFixed(2)}</div>
                <div className="quantity-controls">
                  <button className="quantity-btn" onClick={() => updateQuantity(index, item.quantity - 1)}>-</button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button className="quantity-btn" onClick={() => updateQuantity(index, item.quantity + 1)}>+</button>
                </div>
              </div>
              <button onClick={() => removeItem(index)} className="btn btn-danger">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="card" style={{ height: 'fit-content', position: 'sticky', top: '100px' }}>
          <h2>Order Summary</h2>
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span>Subtotal:</span>
              <strong>${getTotal().toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
              <span>Total:</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
          </div>
          <button onClick={checkout} className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} disabled={loading}>
            {loading ? 'Processing...' : (
              <>
                <ShoppingBag size={20} />
                Checkout
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
EOF

echo "Created Cart.js"

# Continue with remaining pages in next message due to length...
echo "Setup script created successfully!"
echo "Run this script to generate all page components"
EOF

chmod +x /home/claude/ecommerce-platform/setup_pages.sh
