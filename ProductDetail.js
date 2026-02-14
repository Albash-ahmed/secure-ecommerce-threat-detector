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
        <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', height: '400px' }}>
          <img 
            src={product.image_url} 
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop';
            }}
          />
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
