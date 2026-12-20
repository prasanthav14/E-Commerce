import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import AddAdmin from './addadmin';

jest.mock('axios');
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

beforeEach(() => jest.clearAllMocks());

test('admin access switch starts at the user role and saves a boolean for the selected user', async () => {
    axios.mockResolvedValueOnce({ data: { user: { fName: 'Alex', email: 'alex@example.com', isAdmin: true } } })
        .mockResolvedValueOnce({ data: { status: true } });
    render(<AddAdmin />);

    fireEvent.change(screen.getByLabelText('User email'), { target: { value: 'alex@example.com' } });
    await act(async () => { fireEvent.click(screen.getByText('Find user')); });
    fireEvent.change(screen.getByLabelText('Field to update'), { target: { value: 'isAdmin' } });

    const toggle = screen.getByRole('checkbox', { name: 'Admin access on' });
    expect(toggle.checked).toBe(true);
    fireEvent.click(toggle);
    fireEvent.change(screen.getByLabelText('User email'), { target: { value: 'different@example.com' } });
    await act(async () => { fireEvent.click(screen.getByText('Save changes')); });

    expect(axios).toHaveBeenLastCalledWith(expect.objectContaining({
        method: 'patch',
        data: { email: 'alex@example.com', entrySelect: 'isAdmin', entry: false },
        withCredentials: true
    }));
    expect(screen.getByRole('checkbox', { name: 'Admin access off' }).checked).toBe(false);
    expect(screen.getByText('No')).toBeTruthy();
});

test('shows a search failure instead of a missing-user result', async () => {
    axios.mockRejectedValueOnce(new Error('Network error'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<AddAdmin />);

    fireEvent.change(screen.getByLabelText('User email'), { target: { value: 'alex@example.com' } });
    await act(async () => { fireEvent.click(screen.getByText('Find user')); });

    expect(screen.getByRole('alert').textContent).toContain('Could not load the user');
    expect(screen.queryByText('No user found for that email.')).toBeNull();
    log.mockRestore();
});
