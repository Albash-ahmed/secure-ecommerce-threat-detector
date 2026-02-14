import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Search, ShoppingCart, Star } from 'lucide-react';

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

  const generateRating = (price) => {
    // Generate consistent rating based on price
    const baseRating = 3.5 + (price % 1.5);
    return Math.min(5, Math.round(baseRating * 10) / 10);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={16} fill="var(--warning)" color="var(--warning)" />);
    }
    if (hasHalfStar) {
      stars.push(<Star key="half" size={16} fill="var(--warning)" color="var(--warning)" style={{ opacity: 0.5 }} />);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={16} color="var(--text-muted)" />);
    }
    return stars;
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
      <h1 style={{ marginBottom: '2rem' }}>Our Products</h1>

      {message && <div className="alert alert-error">{message}</div>}

      <div className="filters">
        <div className="filter-group">
          <label>Search</label>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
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
          {products.map((product) => {
            const rating = generateRating(product.price);
            return (
              <div
                key={product.id}
                className="product-card"
                onClick={() => navigate(`/products/${product.id}`)}
              >
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="product-image"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop';
                  }}
                />
                <div className="product-info">
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  
                  <div className="product-rating">
                    {renderStars(rating)}
                    <span style={{ marginLeft: '0.5rem', color: 'var(--text-secondary)' }}>
                      {rating}
                    </span>
                  </div>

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
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Products;
