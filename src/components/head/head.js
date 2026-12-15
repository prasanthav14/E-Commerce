import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Badge from '@mui/material/Badge';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Avatar from '@mui/material/Avatar';
import HistoryIcon from '@mui/icons-material/History';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import cartCountStore, { userStore } from '../../zustand/store';
import './head.css';

const StyledBadge = styled(Badge)(({ theme }) => ({
    '& .MuiBadge-badge': {
        right: -3,
        top: 13,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}));

function Head() {
    const navigate = useNavigate();
    const location = useLocation();
    const userData = userStore(state => state.user.data);
    const loginState = userStore(state => state.user.loginState);
    const logOutUser = userStore(state => state.logOutUser);
    const count = cartCountStore(state => state.countVar);
    const [menuOpen, setMenuOpen] = useState(false);
    const [servicesOpen, setServicesOpen] = useState(false);
    const servicesRef = useRef(null);
    const servicesButtonRef = useRef(null);
    const servicesActive = ['/booking', '/rent', '/availability/', '/singlepost/']
        .some(path => location.pathname === path || location.pathname.startsWith(path.endsWith('/') ? path : `${path}/`));

    useEffect(() => {
        setMenuOpen(false);
        setServicesOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!servicesOpen) return;
        function handlePointerDown(event) {
            if (servicesRef.current && !servicesRef.current.contains(event.target)) setServicesOpen(false);
        }
        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setServicesOpen(false);
                servicesButtonRef.current.focus();
            }
        }
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [servicesOpen]);

    function handleLogout() {
        axios({
            url: `${process.env.REACT_APP_SERVER_URL}/auth/logout`,
            method: 'post',
            withCredentials: true,
            responseType: 'json'
        })
            .then(() => {
                logOutUser();
                localStorage.clear();
                toast.error('User logged-out', { onClose: () => navigate('/') });
            })
            .catch(error => {
                console.error('Failed to log out:', error);
                toast.error('Error log-out');
            });
    }

    return (
        <header className="site-header">
            <nav className="container site-header-inner" aria-label="Main navigation">
                <Link to="/" className="site-logo" aria-label="AV Event Solutions home">
                    <img src={`${process.env.PUBLIC_URL}/img/avlogoed.png`} alt="" />
                </Link>
                <button type="button" className="site-menu-toggle" aria-label="Toggle navigation" aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
                    <span></span><span></span><span></span>
                </button>
                <div id="site-navigation" className={`site-header-panel${menuOpen ? ' is-open' : ''}`}>
                    <ul className="site-nav-links">
                        <li><NavLink to="/" end className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`} onClick={() => setMenuOpen(false)}>Home</NavLink></li>
                        <li className="site-services" ref={servicesRef}>
                            <button ref={servicesButtonRef} type="button" className={`site-nav-link site-services-toggle${servicesActive ? ' is-active' : ''}`} aria-expanded={servicesOpen} aria-controls="site-services-menu" onClick={() => setServicesOpen(open => !open)}>
                                Services <span aria-hidden="true" className="site-chevron"></span>
                            </button>
                            {servicesOpen && <ul id="site-services-menu" className="site-services-menu">
                                <li><Link to="/booking" onClick={() => { setServicesOpen(false); setMenuOpen(false); }}>Program Booking</Link></li>
                                <li><Link to="/rent" onClick={() => { setServicesOpen(false); setMenuOpen(false); }}>Rental Services</Link></li>
                            </ul>}
                        </li>
                        <li><NavLink to="/aboutus" className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`} onClick={() => setMenuOpen(false)}>About Us</NavLink></li>
                        {loginState && userData.isAdmin && <li><NavLink to="/admin" className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`} onClick={() => setMenuOpen(false)}>Admin</NavLink></li>}
                    </ul>
                    <div className="site-header-actions">
                        <IconButton component={Link} to="/cart" aria-label="cart" className="site-icon-button" onClick={() => setMenuOpen(false)}>
                            <StyledBadge badgeContent={count} invisible={count <= 0} color="success"><ShoppingCartIcon /></StyledBadge>
                        </IconButton>
                        {loginState && <IconButton component={Link} to="/history/purchase" aria-label="Purchase history" className="site-icon-button" onClick={() => setMenuOpen(false)}><HistoryIcon /></IconButton>}
                        {loginState && <Avatar alt={userData.fName} src={userData.imgUrl} className="site-avatar" />}
                        {loginState
                            ? <button type="button" onClick={handleLogout} className="site-account-button">Logout</button>
                            : <Link to="/login" className="site-account-button" onClick={() => setMenuOpen(false)}>Sign in</Link>}
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Head;
