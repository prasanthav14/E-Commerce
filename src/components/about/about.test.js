import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import About from './about';

test('keeps the developer link available', () => {
    const previousLink = process.env.REACT_APP_LINKEDIN;
    process.env.REACT_APP_LINKEDIN = 'https://example.invalid/developer';
    const open = jest.spyOn(window, 'open').mockImplementation(() => {});
    render(<About />);
    fireEvent.click(screen.getByRole('button', { name: process.env.REACT_APP_MY_EMAIL || 'Developer profile' }));
    expect(open).toHaveBeenCalledWith(`${process.env.REACT_APP_LINKEDIN}`);
    expect(screen.getByRole('heading', { name: 'Vision' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Mission' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Values' })).toBeTruthy();
    open.mockRestore();
    if (previousLink === undefined) delete process.env.REACT_APP_LINKEDIN;
    else process.env.REACT_APP_LINKEDIN = previousLink;
});
