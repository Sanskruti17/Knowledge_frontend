import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">📚 KnowledgeShare</Link>
            <div>
                {user ? (
                    <>
                        <span style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>Hi, {user.username}</span>
                        <Link to="/articles/new">New Article</Link>
                        <button
                            onClick={handleLogout}
                            className="btn btn-secondary"
                            style={{ marginLeft: 16, padding: '6px 12px', fontSize: '0.85rem' }}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/signup">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
