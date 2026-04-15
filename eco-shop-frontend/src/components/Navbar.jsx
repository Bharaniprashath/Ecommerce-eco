import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { notificationAPI } from '../services/api';
import { LeafIcon, CartIcon, BarChartIcon, ShieldCheckIcon } from './Icons';
import './Navbar.css';

/* Inline bell icon for the navbar */
const BellIcon = ({ size = 20 }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle' }}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
);

export default function Navbar({ cartCount }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    // Fetch unread notification count
    useEffect(() => {
        if (!user) { setUnreadCount(0); return; }
        const fetchCount = () => {
            notificationAPI.getUnread()
                .then(res => setUnreadCount(res.data?.length || 0))
                .catch(() => {});
        };
        fetchCount();
        const interval = setInterval(fetchCount, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const handleLogout = () => {
        const confirmLogout = window.confirm("Are you sure you want to logout?");
        if (!confirmLogout) return;
        logout();
        toast.success("Logged out successfully");
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="container navbar-inner">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon"><LeafIcon size={24} /></span>
                    <span className="brand-text">EcoBazaar</span>
                </Link>

                <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    <span></span><span></span><span></span>
                </button>

                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    <Link to="/products" className="nav-link" onClick={() => setMenuOpen(false)}>Products</Link>
                    <Link to="/compare" className="nav-link" onClick={() => setMenuOpen(false)}>Compare</Link>

                    {user ? (
                        <>
                            {/* Notification bell → links to /notifications */}
                            <Link to="/notifications" className="nav-link notification-link" onClick={() => setMenuOpen(false)}>
                                <BellIcon size={18} />
                                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                            </Link>

                            {user.role === 'USER' && (
                                <>
                                    <Link to="/cart" className="nav-link cart-link" onClick={() => setMenuOpen(false)}>
                                        <CartIcon size={16} style={{ marginRight: '4px' }} /> Cart
                                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                                    </Link>
                                    <Link to="/orders" className="nav-link" onClick={() => setMenuOpen(false)}>Orders</Link>
                                </>
                            )}
                            <Link to="/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>

                            {(user.role === 'ADMIN' || user.role === 'SELLER') && (
                                <Link to="/admin/products" className="nav-link" onClick={() => setMenuOpen(false)}>Manage</Link>
                            )}
                            {user.role === 'SELLER' && (
                                <Link to="/seller/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>
                                    <BarChartIcon size={14} style={{ marginRight: '4px' }} /> Seller
                                </Link>
                            )}
                            {user.role === 'ADMIN' && (
                                <Link to="/admin/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>
                                    <ShieldCheckIcon size={14} style={{ marginRight: '4px' }} /> Admin
                                </Link>
                            )}
                            <div className="nav-user">
                                <Link to="/profile" className="nav-link user-link" onClick={() => setMenuOpen(false)}>
                                    <span className="user-avatar">{user.username[0].toUpperCase()}</span>
                                    {user.username}
                                </Link>
                                <button className="btn btn-sm btn-secondary" onClick={handleLogout}>Logout</button>
                            </div>
                        </>
                    ) : (
                        <div className="nav-auth">
                            <Link to="/login" className="btn btn-sm btn-secondary" onClick={() => setMenuOpen(false)}>Login</Link>
                            <Link to="/signup" className="btn btn-sm btn-primary" onClick={() => setMenuOpen(false)}>Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
