import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { ShoppingCart, Package, User, LogOut, Home, Store } from 'lucide-react';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show navbar on admin routes
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Store size={28} />
          Nexora Market
        </Link>

        {user ? (
          <>
            <ul className="navbar-links">
              <li>
                <Link to="/">
                  <Home size={20} />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link to="/products">
                  <Store size={20} />
                  <span>Shop</span>
                </Link>
              </li>
              <li>
                <Link to="/cart">
                  <ShoppingCart size={20} />
                  <span>Cart</span>
                </Link>
              </li>
              <li>
                <Link to="/orders">
                  <Package size={20} />
                  <span>Orders</span>
                </Link>
              </li>
            </ul>

            <div className="navbar-user">
              <User size={20} />
              <span>{user.username}</span>
              <button onClick={handleLogout} className="btn-logout">
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </>
        ) : (
          <ul className="navbar-links">
            <li>
              <Link to="/">
                <Home size={20} />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <Link to="/products">
                <Store size={20} />
                <span>Shop</span>
              </Link>
            </li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/register">Register</Link>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
