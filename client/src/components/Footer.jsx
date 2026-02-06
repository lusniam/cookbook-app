import React from 'react';

const Footer = () => (
    <footer
        className="bg-primary text-center text-muted py-3"
        style={{
            position: 'fixed',
            left: 0,
            bottom: 0,
            width: '100%',
            zIndex: 100,
        }}
    >
        <small className="text-white">
            &copy;Maciej Luśnia - CookBook App, {new Date().getFullYear()}
        </small>
    </footer>
);

export default Footer;