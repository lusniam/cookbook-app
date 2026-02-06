import React from 'react';
import DarkModeToggle from './DarkModeToggle';
import { logoutUser } from '../services/api';

const Navbar = () => {
    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-1">
            <div className="container">
                <a className="navbar-brand fw-bold" href="/" style={{ letterSpacing: '2px' }}>
                    <span role="img" aria-label="logo">🍲</span> CookBook
                </a>
                <div className="d-flex align-items-center gap-2">
                    <a className="btn btn-outline-light btn-sm" href="/">Przepisy</a>
                    <a className="btn btn-outline-light btn-sm" href="/add-recipe">Dodaj przepis</a>
                    <a className="btn btn-outline-light btn-sm" href="/account">Konto</a>
                    <a className="btn btn-outline-light btn-sm" href="/login" onClick={async () => {
                        localStorage.removeItem('token');
                        await logoutUser().catch(err => console.error('Logout failed:', err));
                        window.location = '/login';
                    }}>Wyloguj</a>
                    <DarkModeToggle />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;