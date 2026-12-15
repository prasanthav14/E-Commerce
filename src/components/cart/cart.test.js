import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Cart from './cart';

const mockNavigate = jest.fn();
const mockCartCount = jest.fn();
jest.mock('axios');
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }));
jest.mock('../../zustand/store', () => ({
    __esModule: true,
    default: selector => selector({ cartCount: mockCartCount }),
    userStore: selector => selector({ user: { loginState: true, data: { name: 'Demo', email: 'demo@example.invalid' } } })
}));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() } }));

const items = [
    { refId: 'speaker', brand: 'Demo', modelName: 'Speaker', subCategory: 'Speaker', price: 1800, paSystem: true },
    { refId: 'light', brand: 'Demo', modelName: 'Light', subCategory: 'Light', price: 900, illuminary: true }
];

beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
    mockCartCount.mockClear();
    axios.mockReset();
    axios.mockImplementation(config => Promise.resolve({
        data: items.filter(item => config.data.ids.includes(item.refId))
    }));
});

test('shows an empty cart and offers a route back to equipment', async () => {
    await act(async () => { render(<Cart />); });
    expect(screen.getByText('Your cart is empty.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Browse equipment' }));
    expect(mockNavigate).toHaveBeenCalledWith('/rent');
});

test('updates quantities, totals, product navigation and removal', async () => {
    localStorage.setItem('item', JSON.stringify([{ id: 'speaker', qty: 1 }, { id: 'light', qty: 2 }]));
    await act(async () => { render(<Cart />); });
    expect(screen.getByText('Rs. 3600/-')).toBeTruthy();
    expect(screen.getByText('Rs. 900/-')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'View Demo Speaker' }));
    expect(mockNavigate).toHaveBeenCalledWith('/singlepost/speaker');
    await act(async () => { fireEvent.change(screen.getByLabelText('Quantity for Demo Speaker'), { target: { value: '2' } }); });
    expect(screen.getByText('Rs. 5400/-')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('item'))).toContainEqual({ id: 'speaker', qty: 2 });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Remove Demo Light' })); });
    expect(screen.queryByText('Demo - Light')).toBeNull();
    expect(JSON.parse(localStorage.getItem('item'))).toEqual([{ id: 'speaker', qty: 2 }]);
});

test('sends the selected full and advance totals to checkout', async () => {
    localStorage.setItem('item', JSON.stringify([{ id: 'speaker', qty: 1 }]));
    await act(async () => { render(<Cart />); });
    axios.mockRejectedValue(new Error('Checkout unavailable'));
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pay total' })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pay advance' })); });
    const orders = axios.mock.calls.map(call => call[0]).filter(config => config.url.endsWith('/pay/orders'));
    expect(orders.map(order => order.data.amount)).toEqual([1800, 450]);
    expect(orders.map(order => order.data.paymentType)).toEqual(['Full Payment', 'Advance Payment']);
    expect(orders.every(order => order.data.cart[0].id === 'speaker')).toBe(true);
    expect(orders.every(order => order.withCredentials)).toBe(true);
    error.mockRestore();
});

test('uses the server order amount and does not report success when verification fails', async () => {
    localStorage.setItem('item', JSON.stringify([{ id: 'speaker', qty: 1 }]));
    let checkoutOptions;
    window.Razorpay = function (options) {
        checkoutOptions = options;
        this.on = jest.fn();
        this.open = jest.fn();
    };
    axios.mockImplementation(config => {
        if (config.url.endsWith('/cart/readcart')) return Promise.resolve({ data: [items[0]] });
        if (config.url.endsWith('/pay/orders')) return Promise.resolve({ data: { id: 'order_1', amount: 45000, currency: 'INR' } });
        return Promise.reject(new Error('Verification failed'));
    });
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { render(<Cart />); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pay advance' })); });
    expect(checkoutOptions.amount).toBe(45000);
    expect(checkoutOptions.order_id).toBe('order_1');
    await act(async () => {
        await checkoutOptions.handler({ razorpay_order_id: 'order_1', razorpay_payment_id: 'pay_1', razorpay_signature: 'signature' });
    });
    const verification = axios.mock.calls.map(call => call[0]).find(config => config.url.endsWith('/pay/paymentstatus'));
    expect(verification.data).toEqual(expect.objectContaining({
        status: true,
        razorpayOrderId: 'order_1',
        razorpayPaymentId: 'pay_1',
        razorpaySignature: 'signature',
        date: expect.any(String),
        email: 'demo@example.invalid',
        cart: [{ id: 'speaker', qty: 1 }],
        amount: 450,
        paymentType: 'Advance Payment'
    }));
    expect(Number.isNaN(Date.parse(verification.data.date))).toBe(false);
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('Contact support'));
    expect(localStorage.getItem('item')).not.toBeNull();
    error.mockRestore();
    delete window.Razorpay;
});
