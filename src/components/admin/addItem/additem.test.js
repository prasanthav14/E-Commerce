import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { getDownloadURL, uploadBytes } from 'firebase/storage';
import { userStore } from '../../../zustand/store';
import AddItem from './additem';

jest.mock('axios');
jest.mock('../../../firebaseconfig.js', () => ({}));
jest.mock('firebase/storage', () => ({
    ref: jest.fn(() => ({})),
    uploadBytes: jest.fn(),
    getDownloadURL: jest.fn()
}));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

test('uses the bundled default image and restores it after an uploaded image is submitted', async () => {
    userStore.setState({ user: { loginState: true, data: '' } });
    axios.mockResolvedValue({ data: {} });
    uploadBytes.mockResolvedValue({ ref: { bucket: 'bucket', fullPath: 'image' } });
    getDownloadURL.mockResolvedValue('https://example.com/uploaded-image.jpg');
    const { unmount } = render(<AddItem />);
    const form = screen.getByRole('button', { name: 'Add item' }).closest('form');

    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[0][0].data.ImageUrl).toBe('/assets/default-item.svg');

    fireEvent.input(screen.getByLabelText(/Upload image/), {
        target: { files: [new File(['image'], 'item.jpg', { type: 'image/jpeg' })] }
    });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Upload' })); });
    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[1][0].data.ImageUrl).toBe('https://example.com/uploaded-image.jpg');

    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[2][0].data.ImageUrl).toBe('/assets/default-item.svg');
    unmount();
    userStore.setState({ user: { loginState: false, data: '' } });
});
