import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Welcome from '../../components/welcome/welcome';
import BookingInfo from '../../components/bookinginfo/bookinginfo';
import RentalInfo from '../../components/rentalinfo/rentalinfo';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }));

beforeEach(() => mockNavigate.mockClear());

test('hero and booking actions retain their destinations', () => {
    render(<><Welcome /><BookingInfo /></>);
    fireEvent.click(screen.getByRole('button', { name: 'Plan your event' }));
    fireEvent.click(screen.getByRole('button', { name: 'About us' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start a booking' }));
    expect(mockNavigate.mock.calls).toEqual([['/booking'], ['/aboutus'], ['/booking']]);
});

test('rental cards navigate to the correct availability categories', () => {
    render(<RentalInfo />);
    screen.getAllByRole('button', { name: 'Check availability' }).forEach(button => fireEvent.click(button));
    expect(mockNavigate.mock.calls).toEqual([
        ['/availability/paSystem'],
        ['/availability/illuminary'],
        ['/availability/powerSystem']
    ]);
});
