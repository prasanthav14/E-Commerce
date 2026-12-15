import React from 'react';
import { act, render, screen } from '@testing-library/react';
import axios from 'axios';
import UserData from './userdata';

jest.mock('axios');
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }));
jest.mock('../../loader/loader.js', () => () => <div>Loading history</div>);

beforeEach(() => jest.clearAllMocks());

test('shows a loading state followed by an empty user list', async () => {
    let resolveUsers;
    axios.mockReturnValue(new Promise(resolve => { resolveUsers = resolve; }));
    render(<UserData />);
    expect(screen.getByText('Loading users...')).toBeTruthy();

    await act(async () => { resolveUsers({ data: [] }); });
    expect(screen.getByText('No users found.')).toBeTruthy();
});

test('shows an error when the user list cannot be loaded', async () => {
    axios.mockRejectedValue(new Error('Network error'));
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    await act(async () => { render(<UserData />); });
    expect(screen.getByRole('alert').textContent).toContain('Could not load users');
    log.mockRestore();
});
