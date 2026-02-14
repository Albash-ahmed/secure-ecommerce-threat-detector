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
              <img 
                src={item.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'}
                alt={item.name}
                className="cart-item-image"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop';
                }}
              />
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
