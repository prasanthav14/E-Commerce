import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Singlepost from './singlepost';

const mockNavigate = jest.fn();
const mockCartCount = jest.fn();
let mockRefId = 'speaker';
jest.mock('axios');
jest.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useParams: () => ({ refId: mockRefId })
}));
jest.mock('../../zustand/store', () => selector => selector({ cartCount: mockCartCount }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn() } }));

const speaker = {
    refId: 'speaker', brand: 'Demo', modelName: 'Speaker', subCategory: 'Speaker',
    imageUrl: '/img/PA.png', price: 1800, power: 500, paSystem: true, onStage: true,
    breif: 'First paragraph$Second paragraph'
};

beforeEach(() => {
    mockRefId = 'speaker';
    mockNavigate.mockClear();
    mockCartCount.mockClear();
    localStorage.clear();
    axios.mockReset();
});

test('shows product details and preserves cart and category navigation', async () => {
    axios.mockResolvedValue({ data: speaker });
    await act(async () => { render(<Singlepost />); });
    expect(screen.getByRole('heading', { name: 'Demo - Speaker' })).toBeTruthy();
    expect(screen.getByText('First paragraph')).toBeTruthy();
    expect(screen.getByText('Second paragraph')).toBeTruthy();
    expect(screen.getByText('500')).toBeTruthy();
    expect(screen.getByText('On Stage')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(JSON.parse(localStorage.getItem('item'))).toEqual([{ id: 'speaker', qty: 1 }]);
    expect(mockCartCount).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: /Back to equipment/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/availability/paSystem');
});

test('explains that reviews are unavailable without offering a nonfunctional form', async () => {
    axios.mockResolvedValue({ data: speaker });
    await act(async () => { render(<Singlepost />); });
    expect(screen.getByText('Reviews are currently unavailable. You cannot submit a review at this time.')).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: /review/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /publish/i })).toBeNull();
});

test('updates the displayed product when the route changes', async () => {
    axios.mockResolvedValueOnce({ data: speaker }).mockResolvedValueOnce({
        data: { ...speaker, refId: 'light', modelName: 'Light', paSystem: false, illuminary: true }
    });
    let view;
    await act(async () => { view = render(<Singlepost />); });
    mockRefId = 'light';
    await act(async () => { view.rerender(<Singlepost />); });
    expect(screen.getByRole('heading', { name: 'Demo - Light' })).toBeTruthy();
    expect(axios.mock.calls[1][0].data).toEqual({ id: 'light' });
    fireEvent.click(screen.getByRole('button', { name: /Back to equipment/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/availability/illuminary');
});

test('shows an explicit message when the item is missing or fails to load', async () => {
    axios.mockResolvedValueOnce({ data: null }).mockRejectedValueOnce(new Error('Network error'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    let view;
    await act(async () => { view = render(<Singlepost />); });
    expect(screen.getByText('This equipment could not be found.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Browse equipment' }));
    expect(mockNavigate).toHaveBeenCalledWith('/rent');
    mockRefId = 'another';
    await act(async () => { view.rerender(<Singlepost />); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load equipment');
    expect(mockNavigate).not.toHaveBeenCalledWith(-1);
    log.mockRestore();
});
