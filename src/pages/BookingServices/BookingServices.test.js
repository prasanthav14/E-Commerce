import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import BookingServices from './BookingServices';
import { bookingStore, userStore } from '../../zustand/store';

jest.mock('axios');
jest.mock('../../components/head/head', () => () => null);
jest.mock('../../components/footer/footer', () => () => null);
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() } }));

const user = { fName: 'Demo', lName: 'User', email: 'demo@example.invalid' };
const speaker = { paSystem: true, subCategory: 'Speaker', price: 1800 };

beforeEach(() => {
    bookingStore.getState().setGlobalState('personal');
    userStore.getState().logInUser(true, user);
    axios.mockReset();
    axios.mockImplementation(config => {
        if (config.url.endsWith('/auth/success')) return Promise.resolve({ data: user });
        if (config.url.endsWith('/item/readitem')) return Promise.resolve({ data: [speaker] });
        return Promise.reject(new Error('Checkout unavailable'));
    });
});

test('advances from contact details through requirements to an accurate payment summary', async () => {
    await act(async () => { render(<MemoryRouter><BookingServices /></MemoryRouter>); });
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    fireEvent.change(screen.getAllByLabelText('Place')[0], { target: { value: 'Kochi' } });
    fireEvent.change(screen.getAllByLabelText('District')[0], { target: { value: 'Ernakulam' } });
    fireEvent.change(screen.getAllByLabelText('Phone Number')[0], { target: { value: '1234567890' } });
    fireEvent.click(screen.getByLabelText('Same as personal address'));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Continue to requirements' })); });
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Event Name'), { target: { value: 'Demo event' } });
    const date = new Date();
    date.setDate(date.getDate() + 3);
    const localDate = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
    fireEvent.change(screen.getByLabelText('Event Date'), { target: { value: localDate } });
    fireEvent.change(screen.getByLabelText('Event Time'), { target: { value: '18:00' } });
    fireEvent.change(screen.getByLabelText('Expected wattage of PA system'), { target: { value: '500W' } });
    fireEvent.change(screen.getByLabelText('Quantity for PA System Speaker'), { target: { value: '2' } });
    fireEvent.change(screen.getByPlaceholderText('Note down your comments...'), { target: { value: 'Demo setup' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Review booking' })); });
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
    expect(screen.getByText('Demo event')).toBeTruthy();
    expect(screen.getByText('Demo setup')).toBeTruthy();
    expect(screen.getAllByText('Kochi, Ernakulam dist.')).toHaveLength(2);
    const summary = within(screen.getByLabelText('Booking payment summary'));
    expect(summary.getByText('Rs. 3600/-')).toBeTruthy();
    expect(summary.getByText('Rs. 900/-')).toBeTruthy();
    expect(summary.getByText(/remaining Rs. 2700/)).toBeTruthy();
    expect(axios.mock.calls.filter(call => call[0].url.endsWith('/pay/booking'))).toHaveLength(0);
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { fireEvent.click(summary.getByRole('button', { name: 'Pay total' })); });
    await act(async () => { fireEvent.click(summary.getByRole('button', { name: 'Pay advance' })); });
    const orders = axios.mock.calls.map(call => call[0]).filter(config => config.url.endsWith('/pay/booking'));
    expect(orders.map(order => order.data.amount)).toEqual([3600, 900]);
    expect(orders.map(order => order.data.paymentType)).toEqual(['Full Payment', 'Advance Payment']);
    expect(orders.every(order => order.data.bookingData.bookingItems.items[0].subCategory === 'Speaker')).toBe(true);
    expect(orders.every(order => order.withCredentials)).toBe(true);
    log.mockRestore();
});

test('reports an equipment loading failure in the requirements step', async () => {
    bookingStore.getState().setGlobalState('required');
    axios.mockRejectedValue(new Error('Network error'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { render(<MemoryRouter><BookingServices /></MemoryRouter>); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load equipment');
    log.mockRestore();
});

test('previous step requires confirmation before changing steps', async () => {
    bookingStore.getState().setGlobalState('required');
    const confirm = jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    await act(async () => { render(<MemoryRouter><BookingServices /></MemoryRouter>); });
    fireEvent.click(screen.getByRole('button', { name: 'Previous step' }));
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Previous step' })); });
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    confirm.mockRestore();
});
