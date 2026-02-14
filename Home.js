import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { ShoppingBag, Truck, Shield, TrendingUp } from 'lucide-react';

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/products');
    }
  };

  const handleBrowseProducts = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/products');
    }
  };

  return (
    <div className="container">
      <div className="hero">
        <h1>Welcome to Nexora Market</h1>
        <p>Discover premium products with fast shipping and great prices</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button onClick={handleGetStarted} className="btn btn-primary">
            Get Started
          </button>
          <button onClick={handleBrowseProducts} className="btn btn-secondary">
            Browse Products
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card info" style={{ borderLeft: '4px solid var(--primary)' }}>
          <ShoppingBag size={40} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <h3>Wide Selection</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Browse our extensive product catalog</p>
        </div>
        <div className="stat-card low" style={{ borderLeft: '4px solid var(--secondary)' }}>
          <Truck size={40} style={{ marginBottom: '1rem', color: 'var(--secondary)' }} />
          <h3>Fast Shipping</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Quick delivery to your doorstep</p>
        </div>
        <div className="stat-card medium" style={{ borderLeft: '4px solid var(--warning)' }}>
          <Shield size={40} style={{ marginBottom: '1rem', color: 'var(--warning)' }} />
          <h3>Secure Payments</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Safe and protected transactions</p>
        </div>
        <div className="stat-card high" style={{ borderLeft: '4px solid var(--info)' }}>
          <TrendingUp size={40} style={{ marginBottom: '1rem', color: 'var(--info)' }} />
          <h3>Best Prices</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Competitive pricing guaranteed</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '3rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Why Choose Nexora Market?</h2>
        <div className="grid grid-2">
          <div>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary-light)' }}>For Customers</h3>
            <ul style={{ lineHeight: '2', color: 'var(--text-secondary)' }}>
              <li>Browse extensive product catalog</li>
              <li>Easy shopping cart management</li>
              <li>Quick and secure checkout</li>
              <li>Track your order history</li>
              <li>Competitive pricing</li>
            </ul>
          </div>
          <div>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary-light)' }}>Our Promise</h3>
            <ul style={{ lineHeight: '2', color: 'var(--text-secondary)' }}>
              <li>Quality products guaranteed</li>
              <li>Fast and reliable shipping</li>
              <li>Responsive customer support</li>
              <li>Easy returns and refunds</li>
              <li>Protected payment processing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
