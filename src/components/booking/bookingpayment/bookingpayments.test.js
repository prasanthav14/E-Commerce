import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import Bookingpayments from './bookingpayments';

const mockNavigate = jest.fn();
const mockSetGlobalState = jest.fn();
jest.mock('axios');
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock('../../../zustand/store', () => ({
    userStore: selector => selector({
        user: { loginState: true, data: { fName: 'Demo', lName: 'User', email: 'demo@example.invalid' } }
    }),
    bookingDataStore: selector => selector({
        bookingGlobalState: 'personal',
        bookingData: {
            amount: 800,
            contactData: {
                fName: 'Demo', lName: 'User', place: 'Town', district: 'District', phone: '123',
                email: 'contact@example.invalid', billingfName: 'Demo', billinglName: 'User',
                billingplace: 'Town', billingdistrict: 'District', billingphone: '123',
                billingemail: 'billing@example.invalid'
            },
            bookingItems: {
                eventName: 'Demo event', eventDate: '2026-12-15', eventTime: '18:00',
                onstage: true, openstage: false, pasystem: false, items: [], comments: ''
            }
        }
    }),
    bookingStore: selector => selector({ setGlobalState: mockSetGlobalState })
}));

beforeEach(() => {
    mockNavigate.mockClear();
    mockSetGlobalState.mockClear();
    axios.mockReset();
});

test('preserves booking details in payment status requests', async () => {
    let checkoutOptions;
    window.Razorpay = function (options) {
        checkoutOptions = options;
        this.on = jest.fn();
        this.open = jest.fn();
    };
    axios.mockImplementation(config => config.url.endsWith('/pay/booking')
        ? Promise.resolve({ data: { id: 'order_1', amount: 20000, currency: 'INR' } })
        : Promise.reject(new Error('Verification unavailable')));
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => { render(<Bookingpayments />); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pay advance' })); });
    await act(async () => {
        await checkoutOptions.handler({
            razorpay_order_id: 'order_1',
            razorpay_payment_id: 'pay_1',
            razorpay_signature: 'signature'
        });
    });

    const verification = axios.mock.calls.map(([config]) => config)
        .find(config => config.url.endsWith('/pay/bookingpaymentstatus'));
    expect(verification.data).toEqual(expect.objectContaining({
        status: true,
        razorpayOrderId: 'order_1',
        razorpayPaymentId: 'pay_1',
        razorpaySignature: 'signature',
        date: expect.any(String),
        email: 'demo@example.invalid',
        bookingData: expect.objectContaining({
            amount: 800,
            bookingItems: expect.objectContaining({ eventName: 'Demo event' })
        }),
        amount: 200,
        paymentType: 'Advance Payment'
    }));
    expect(Number.isNaN(Date.parse(verification.data.date))).toBe(false);

    error.mockRestore();
    delete window.Razorpay;
});
