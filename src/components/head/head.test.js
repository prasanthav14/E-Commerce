import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Head from './head';
import Footer from '../footer/footer';
import cartCountStore, { userStore } from '../../zustand/store';

jest.mock('axios');
jest.mock('react-toastify', () => ({ toast: { error: jest.fn() } }));

function Location() {
    const location = useLocation();
    return <p data-testid="location">{location.pathname}</p>;
}

function renderNavigation(path) {
    return render(<MemoryRouter initialEntries={[path]}><Head /><Location /><Footer /></MemoryRouter>);
}

beforeEach(() => {
    jest.clearAllMocks();
    userStore.getState().logOutUser();
    cartCountStore.getState().cartCount(0);
    localStorage.clear();
});

test('highlights the current page and the logo navigates home', () => {
    renderNavigation('/aboutus');
    const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(nav.getByRole('link', { name: 'About Us' }).getAttribute('aria-current')).toBe('page');
    expect(nav.getByRole('link', { name: 'Home', exact: true }).getAttribute('aria-current')).toBeNull();
    fireEvent.click(nav.getByRole('link', { name: 'AV Event Solutions home' }));
    expect(screen.getByTestId('location').textContent).toBe('/');
    expect(nav.getByRole('link', { name: 'Home', exact: true }).getAttribute('aria-current')).toBe('page');
    expect(axios.get).not.toHaveBeenCalled();
});

test('services menu and mobile navigation close after navigation or Escape', () => {
    renderNavigation('/availability/paSystem');
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    const services = screen.getByRole('button', { name: 'Services' });
    expect(services.className).toContain('is-active');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(services);
    expect(services.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(services.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(services);
    fireEvent.click(services);
    fireEvent.click(screen.getByRole('link', { name: 'Program Booking' }));
    expect(screen.getByTestId('location').textContent).toBe('/booking');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(services.getAttribute('aria-expanded')).toBe('false');
});

test('footer links and signed-in actions retain their destinations', () => {
    userStore.getState().logInUser(true, { fName: 'Demo', isAdmin: true });
    cartCountStore.getState().cartCount(2);
    renderNavigation('/');
    expect(screen.getByRole('link', { name: 'Admin' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Purchase history' }));
    expect(screen.getByTestId('location').textContent).toBe('/history/purchase');
    fireEvent.click(screen.getByRole('link', { name: 'cart' }));
    expect(screen.getByTestId('location').textContent).toBe('/cart');
    const footer = within(screen.getByRole('navigation', { name: 'Footer navigation' }));
    fireEvent.click(footer.getByRole('link', { name: 'Rental' }));
    expect(screen.getByTestId('location').textContent).toBe('/rent');
});

test('logout still uses the credentialed endpoint and clears user state', async () => {
    userStore.getState().logInUser(true, { fName: 'Demo', isAdmin: false });
    localStorage.setItem('item', '[]');
    axios.mockResolvedValue({ data: {} });
    renderNavigation('/');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Logout' })); });
    expect(axios.mock.calls[0][0]).toMatchObject({ method: 'post', withCredentials: true, url: expect.stringContaining('/auth/logout') });
    expect(userStore.getState().user.loginState).toBe(false);
    expect(localStorage.getItem('item')).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('User logged-out', expect.objectContaining({ onClose: expect.any(Function) }));
});
