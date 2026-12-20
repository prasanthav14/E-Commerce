import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import Singlehistory from './singlehistory';

const mockNavigate = jest.fn();
let mockOrderId = 'order-success';
let mockLoginState = true;
jest.mock('axios');
jest.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    useParams: () => ({ orderid: mockOrderId })
}));
jest.mock('../../zustand/store', () => ({
    userStore: selector => selector({ user: { loginState: mockLoginState } })
}));

const booking = {
    status: true, razorpayOrderId: 'order-success', date: '2026-12-01T10:00:00Z',
    paymentType: 'Advance Payment', amount: 900, razorpayPaymentId: 'pay-demo', razorpaySignature: 'sig-demo',
    bookingData: {
        bookingItems: {
            eventName: 'Demo event', eventDate: '2026-12-20', eventTime: '18:00',
            onstage: true, pasystem: true, pawattage: '500W', comments: 'Demo setup',
            items: [{ category: 'PA System', subCategory: 'Speaker', qty: 2 }]
        },
        contactData: {
            fName: 'Demo', lName: 'User', place: 'Kochi', district: 'Ernakulam',
            phone: '1234567890', email: 'demo@example.invalid',
            billingfName: 'Demo', billinglName: 'User', billingplace: 'Kochi',
            billingdistrict: 'Ernakulam', billingphone: '1234567890', billingemail: 'demo@example.invalid'
        }
    }
};

beforeEach(() => {
    mockOrderId = 'order-success';
    mockLoginState = true;
    mockNavigate.mockClear();
    axios.mockReset();
});

test('displays the booked event, requirements and payment details', async () => {
    axios.mockResolvedValue({ data: [booking] });
    await act(async () => { render(<Singlehistory />); });
    expect(axios.mock.calls[0][0]).toMatchObject({ data: { orderid: 'order-success' }, withCredentials: true });
    expect(screen.getByRole('heading', { name: 'Demo event' })).toBeTruthy();
    expect(screen.getByText('Payment successful')).toBeTruthy();
    expect(screen.getByText('PA Wattage: 500W')).toBeTruthy();
    expect(screen.getByText('Speaker')).toBeTruthy();
    expect(screen.getByText('Demo setup')).toBeTruthy();
    const payment = within(screen.getByLabelText('Payment details'));
    expect(payment.getByText('Rs. 900/-')).toBeTruthy();
    expect(payment.getByText('To be paid: Rs. 2700/-')).toBeTruthy();
    expect(payment.getByText('pay-demo')).toBeTruthy();
    expect(payment.getByText('sig-demo')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to booking history' }));
    expect(mockNavigate).toHaveBeenCalledWith('/history/booking');
});

test('updates on route changes and shows failure details', async () => {
    axios.mockResolvedValueOnce({ data: [booking] }).mockResolvedValueOnce({
        data: [{ ...booking, status: false, order_id: 'order-failed', reason: 'cancelled', description: 'Payment cancelled' }]
    });
    let view;
    await act(async () => { view = render(<Singlehistory />); });
    mockOrderId = 'order-failed';
    await act(async () => { view.rerender(<Singlehistory />); });
    expect(screen.getByText('Payment failed')).toBeTruthy();
    expect(screen.getByText('Order ID: order-failed')).toBeTruthy();
    expect(screen.getByText('Payment cancelled')).toBeTruthy();
    expect(screen.queryByText(/To be paid:/)).toBeNull();
    expect(axios.mock.calls[1][0].data).toEqual({ orderid: 'order-failed' });
});

test('distinguishes missing bookings from request errors', async () => {
    axios.mockResolvedValueOnce({ data: [] }).mockRejectedValueOnce(new Error('Network error'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    let view;
    await act(async () => { view = render(<Singlehistory />); });
    expect(screen.getByText('Booking not found or unavailable.')).toBeTruthy();
    mockOrderId = 'another';
    await act(async () => { view.rerender(<Singlehistory />); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load booking details');
    log.mockRestore();
});

test('does not request private details while signed out', async () => {
    mockLoginState = false;
    await act(async () => { render(<Singlehistory />); });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
    expect(axios).not.toHaveBeenCalled();
});
