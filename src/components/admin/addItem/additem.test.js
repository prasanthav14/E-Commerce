import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { userStore } from '../../../zustand/store';
import AddItem from './additem';

jest.mock('axios');
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

test('uses the bundled default image and restores it after an uploaded image is submitted', async () => {
    userStore.setState({ user: { loginState: true, data: '' } });
    axios.mockResolvedValue({ data: {} });
    const { unmount } = render(<AddItem />);
    const form = screen.getByRole('button', { name: 'Add item' }).closest('form');

    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[0][0].data.ImageUrl).toBe('/assets/default-item.svg');

    const file = new File(['image'], 'item.jpg', { type: 'image/jpeg' });
    fireEvent.input(screen.getByLabelText(/Upload image/), { target: { files: [file] } });
    expect(screen.getByRole('button', { name: 'Add item' })).toBeDisabled();
    axios.mockResolvedValueOnce({ data: { imageUrl: 'https://example.com/uploaded-image.jpg' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Upload' })); });
    expect(axios.mock.calls[1][0]).toMatchObject({
        method: 'post', url: expect.stringContaining('/item/image'), data: file,
        headers: { 'Content-Type': 'image/jpeg' }, withCredentials: true
    });
    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[2][0].data.ImageUrl).toBe('https://example.com/uploaded-image.jpg');

    await act(async () => { fireEvent.submit(form); });
    expect(axios.mock.calls[3][0].data.ImageUrl).toBe('/assets/default-item.svg');
    unmount();
    userStore.setState({ user: { loginState: false, data: '' } });
});

test('prevents submission when image upload fails', async () => {
    userStore.setState({ user: { loginState: true, data: '' } });
    axios.mockRejectedValueOnce(new Error('Upload failed'));
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(<AddItem />);
    fireEvent.input(screen.getByLabelText(/Upload image/), {
        target: { files: [new File(['image'], 'item.png', { type: 'image/png' })] }
    });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Upload' })); });
    expect(screen.getByRole('button', { name: 'Add item' })).toBeDisabled();
    consoleError.mockRestore();
    unmount();
    userStore.setState({ user: { loginState: false, data: '' } });
});

test('prevents changing the selected image while it is uploading', async () => {
    userStore.setState({ user: { loginState: true, data: '' } });
    let resolveUpload;
    axios.mockReturnValueOnce(new Promise(resolve => { resolveUpload = resolve; }));
    const { unmount } = render(<AddItem />);
    const input = screen.getByLabelText(/Upload image/);
    fireEvent.input(input, {
        target: { files: [new File(['image'], 'item.png', { type: 'image/png' })] }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(input).toBeDisabled();
    await act(async () => { resolveUpload({ data: { imageUrl: 'https://example.com/item.png' } }); });
    expect(input).toBeEnabled();

    unmount();
    userStore.setState({ user: { loginState: false, data: '' } });
});
