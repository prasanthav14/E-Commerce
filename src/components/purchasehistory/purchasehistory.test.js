import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Purchasehistory from './purchasehistory';

const mockNavigate = jest.fn();
let mockSelector = 'purchase';
let mockLoginState = true;
jest.mock('axios');
jest.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useParams: () => ({ bookorpurchase: mockSelector })
}));
jest.mock('../../zustand/store', () => ({
    userStore: selector => selector({ user: { loginState: mockLoginState, data: { email: 'demo@example.invalid' } } })
}));

const product = { refId: 'speaker', brand: 'Demo', modelName: 'Speaker', subCategory: 'Speaker', imageUrl: '/img/PA.png' };
const purchase = {
    status: true, razorpayOrderId: 'order-success', date: '2026-12-01T10:00:00Z',
    paymentType: 'Advance Payment', amount: 900, cart: [{ id: 'speaker', qty: 2 }]
};
const failed = {
    ...purchase, status: false, order_id: 'order-failed', amount: 1800,
    reason: 'payment_cancelled', description: 'Payment was cancelled', cart: [{ id: 'removed-item', qty: 1 }]
};
const booking = {
    ...purchase,
    bookingData: { bookingItems: { eventName: 'Demo event', eventDate: '2026-12-20', eventTime: '18:00' } }
};

beforeEach(() => {
    mockSelector = 'purchase';
    mockLoginState = true;
    mockNavigate.mockClear();
    axios.mockReset();
});

test('shows payment outcomes and quantities without losing records for removed equipment', async () => {
    axios.mockResolvedValueOnce({ data: [purchase, failed] }).mockResolvedValueOnce({ data: [product] });
    await act(async () => { render(<Purchasehistory />); });
    expect(screen.getByText('Payment successful')).toBeTruthy();
    expect(screen.getByText('Payment failed')).toBeTruthy();
    expect(screen.getByText('Payment was cancelled')).toBeTruthy();
    expect(screen.getByText('Demo - Speaker')).toBeTruthy();
    expect(screen.getByText('Quantity: 2')).toBeTruthy();
    expect(screen.getByText('Item removed-item')).toBeTruthy();
    expect(screen.getByText('Rs. 900/-')).toBeTruthy();
    expect(axios).toHaveBeenCalledTimes(2);
    expect(axios.mock.calls[0][0]).toMatchObject({
        data: { entrySelect: 'email', entry: 'demo@example.invalid' }, withCredentials: true
    });
    expect(axios.mock.calls[1][0].data).toEqual({ ids: ['speaker', 'removed-item'] });
});

test('keeps the active tab in sync with the route and retains booking detail links', async () => {
    axios.mockResolvedValue({ data: [] });
    let view;
    await act(async () => { view = render(<Purchasehistory />); });
    fireEvent.click(screen.getByRole('button', { name: 'Booking' }));
    expect(mockNavigate).toHaveBeenCalledWith('/history/booking');
    mockSelector = 'booking';
    axios.mockResolvedValue({ data: [booking, { ...booking, status: false, order_id: 'failed-booking' }] });
    await act(async () => { view.rerender(<Purchasehistory />); });
    expect(screen.getByRole('heading', { name: 'Booking History' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Booking' }).getAttribute('aria-pressed')).toBe('true');
    const links = screen.getAllByRole('button', { name: 'View booking details' });
    fireEvent.click(links[0]);
    expect(mockNavigate).toHaveBeenCalledWith('/singlehistory/order-success');
    fireEvent.click(links[1]);
    expect(mockNavigate).toHaveBeenCalledWith('/singlehistory/failed-booking');
    mockSelector = 'purchase';
    axios.mockResolvedValue({ data: [] });
    await act(async () => { view.rerender(<Purchasehistory />); });
    expect(screen.getByRole('button', { name: 'Purchase' }).getAttribute('aria-pressed')).toBe('true');
});

test('switches between populated histories without rendering records in the wrong tab', async () => {
    const bookingOnly = {
        status: true, razorpayOrderId: 'booking-only', date: '2026-12-01T10:00:00Z',
        paymentType: 'Full Payment', amount: 1800,
        bookingData: { bookingItems: { eventName: 'Demo event', eventDate: '2026-12-20', eventTime: '18:00' } }
    };
    let resolveBooking;
    axios.mockImplementation(config => {
        if (config.url.endsWith('/gethistory')) return Promise.resolve({ data: [purchase] });
        if (config.url.endsWith('/getbookinghistory')) return new Promise(resolve => { resolveBooking = resolve; });
        return Promise.resolve({ data: [product] });
    });
    let view;
    await act(async () => { view = render(<Purchasehistory />); });
    expect(screen.getByText('Demo - Speaker')).toBeTruthy();

    mockSelector = 'booking';
    await act(async () => { view.rerender(<Purchasehistory />); });
    expect(screen.getByRole('status').textContent).toContain('Loading your history');
    expect(screen.queryByText('Demo - Speaker')).toBeNull();
    await act(async () => { resolveBooking({ data: [bookingOnly] }); });
    expect(screen.getByText('Demo event')).toBeTruthy();

    mockSelector = 'purchase';
    await act(async () => { view.rerender(<Purchasehistory />); });
    expect(screen.getByText('Demo - Speaker')).toBeTruthy();
    expect(screen.queryByText('Demo event')).toBeNull();
});

test('offers sign-in without requesting private history when signed out', async () => {
    mockLoginState = false;
    await act(async () => { render(<Purchasehistory />); });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
    expect(axios).not.toHaveBeenCalled();
});

test('provides relevant browse actions for empty purchase and booking history', async () => {
    axios.mockResolvedValue({ data: [] });
    let view;
    await act(async () => { view = render(<Purchasehistory />); });
    fireEvent.click(screen.getByRole('button', { name: 'Browse equipment' }));
    expect(mockNavigate).toHaveBeenCalledWith('/rent');
    mockSelector = 'booking';
    await act(async () => { view.rerender(<Purchasehistory />); });
    fireEvent.click(screen.getByRole('button', { name: 'Book an event' }));
    expect(mockNavigate).toHaveBeenCalledWith('/booking');
});

test('shows a retryable error instead of treating a failed request as empty history', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    axios.mockRejectedValueOnce(new Error('Network error')).mockResolvedValueOnce({ data: [] });
    await act(async () => { render(<Purchasehistory />); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load your history');
    expect(screen.queryByText('No purchases yet.')).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Try again' })); });
    expect(screen.getByText('No purchases yet.')).toBeTruthy();
    log.mockRestore();
});

test('retains payment details and reports item lookup errors', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    axios.mockResolvedValueOnce({ data: [purchase] }).mockRejectedValueOnce(new Error('Item lookup failed'));
    await act(async () => { render(<Purchasehistory />); });
    expect(screen.getByRole('alert').textContent).toContain('Equipment details could not be loaded');
    expect(screen.getByText('Rs. 900/-')).toBeTruthy();
    expect(screen.getByText('Quantity: 2')).toBeTruthy();
    log.mockRestore();
});
