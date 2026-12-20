import React from 'react';
import { Link } from 'react-router-dom';
import './footer.css';

function Footer() {
    return (
        <footer className="site-footer">
            <div className="container site-footer-inner">
                <div className="site-footer-brand">
                    <strong>AV Event Solutions</strong>
                    <p>Sound, lighting and equipment for your events.</p>
                </div>
                <nav aria-label="Footer navigation">
                    <ul className="site-footer-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/booking">Booking</Link></li>
                        <li><Link to="/rent">Rental</Link></li>
                        <li><Link to="/aboutus">About Us</Link></li>
                    </ul>
                </nav>
            </div>
            <div className="container site-footer-bottom">© {new Date().getFullYear()} AV Event Solutions</div>
        </footer>
    );
}

export default Footer;
