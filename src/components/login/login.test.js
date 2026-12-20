import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Login from './login';

test('marks an initiated Google sign-in before redirecting', () => {
    sessionStorage.clear();
    const open = jest.spyOn(window, 'open').mockImplementation(() => {
        expect(sessionStorage.getItem('loginPending')).toBe('true');
    });
    render(<Login />);
    fireEvent.click(screen.getByRole('button', { name: /Sign in with google/i }));
    expect(open).toHaveBeenCalledWith(`${process.env.REACT_APP_SERVER_URL}/auth/google`, '_self');
    open.mockRestore();
    sessionStorage.clear();
});

test('shows the bundled login illustration', () => {
    const { container } = render(<Login />);
    expect(container.querySelector('img').getAttribute('src')).toBe('/assets/login-illustration.svg');
});
