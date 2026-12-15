import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Checkavailability from './checkavailability';

const mockNavigate = jest.fn();
const mockCartCount = jest.fn();
let mockSelector = 'paSystem';
jest.mock('axios');
jest.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useParams: () => ({ selector: mockSelector })
}));
jest.mock('../../zustand/store', () => selector => selector({ cartCount: mockCartCount }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn() } }));

const items = [
    { refId: 'speaker', brand: 'Demo', modelName: 'Speaker', subCategory: 'Speaker', breif: 'A speaker', price: 1800, paSystem: true, illuminary: false, powerSystem: false },
    { refId: 'light', brand: 'Demo', modelName: 'Light', subCategory: 'Light', breif: 'A light', price: 900, paSystem: false, illuminary: true, powerSystem: false }
];

beforeEach(() => {
    mockSelector = 'paSystem';
    mockNavigate.mockClear();
    mockCartCount.mockClear();
    localStorage.clear();
    axios.mockReset();
});

test('filters by route, updates on navigation, and retains product and cart actions', async () => {
    axios.mockResolvedValue({ data: items });
    let view;
    await act(async () => { view = render(<Checkavailability />); });
    expect(screen.getByText('Demo - Speaker')).toBeTruthy();
    expect(screen.queryByText('Demo - Light')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'View Demo Speaker' }));
    expect(mockNavigate).toHaveBeenCalledWith('/singlepost/speaker');
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(JSON.parse(localStorage.getItem('item'))).toEqual([{ id: 'speaker', qty: 1 }]);
    fireEvent.click(screen.getByRole('button', { name: 'Illumination' }));
    expect(mockNavigate).toHaveBeenCalledWith('/availability/illuminary');
    mockSelector = 'illuminary';
    view.rerender(<Checkavailability />);
    expect(screen.getByText('Demo - Light')).toBeTruthy();
    expect(screen.queryByText('Demo - Speaker')).toBeNull();
    expect(screen.getByRole('button', { name: 'Illumination' }).getAttribute('aria-pressed')).toBe('true');
});

test('shows an empty state for a category without equipment', async () => {
    mockSelector = 'powerSystem';
    axios.mockResolvedValue({ data: items });
    await act(async () => { render(<Checkavailability />); });
    expect(screen.getByText('No equipment found in this category.')).toBeTruthy();
});

test('shows an error instead of an indefinite loader if the request fails', async () => {
    axios.mockRejectedValue(new Error('Network error'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { render(<Checkavailability />); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load equipment');
    log.mockRestore();
});
