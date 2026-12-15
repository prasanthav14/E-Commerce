import React from 'react';
import { act, render } from '@testing-library/react';
import axios from 'axios';
import { toast } from 'react-toastify';
import App from './App';

const mockLogIn = jest.fn();
const mockLogOut = jest.fn();
const mockCartCount = jest.fn();
jest.mock('axios');
jest.mock('./zustand/store', () => ({
  __esModule: true,
  default: selector => selector({ cartCount: mockCartCount }),
  userStore: selector => selector({ logInUser: mockLogIn, logOutUser: mockLogOut })
}));
jest.mock('react-toastify', () => ({
  ToastContainer: () => null,
  toast: { success: jest.fn(), POSITION: { TOP_CENTER: 'top-center' } }
}));
jest.mock('./pages/BookingServices/BookingServices', () => () => null);
jest.mock('./pages/Home/Home', () => () => null);
jest.mock('./pages/RentServices/RentServices', () => () => null);
jest.mock('./pages/LoginPage/LoginPage', () => () => null);
jest.mock('./pages/AdminPage/AdminPage', () => () => null);
jest.mock('./pages/CheckAvailability/CheckAvailability', () => () => null);
jest.mock('./pages/SinglePost/SinglePost', () => () => null);
jest.mock('./pages/CartPage/CartPage', () => () => null);
jest.mock('./pages/HistoryPage/HistoryPage', () => () => null);
jest.mock('./pages/AboutUs/AboutUs', () => () => null);
jest.mock('./pages/SingleHistory/SingleHistory', () => () => null);

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
  localStorage.clear();
  axios.mockResolvedValue({ data: { fName: 'Demo' } });
});

test('restores an existing session without showing a login popup', async () => {
  await act(async () => { render(<App />); });
  expect(mockLogIn).toHaveBeenCalledWith(true, { fName: 'Demo' });
  expect(toast.success).not.toHaveBeenCalled();
});

test('shows a login popup once after an initiated sign-in, not on subsequent reloads', async () => {
  sessionStorage.setItem('loginPending', 'true');
  let view;
  await act(async () => { view = render(<App />); });
  expect(toast.success).toHaveBeenCalledWith('Demo logged-in');
  expect(sessionStorage.getItem('loginPending')).toBeNull();
  view.unmount();
  await act(async () => { render(<App />); });
  expect(toast.success).toHaveBeenCalledTimes(1);
});

test('does not report a successful login when the session request fails', async () => {
  sessionStorage.setItem('loginPending', 'true');
  axios.mockRejectedValue(new Error('Unauthorized'));
  const log = jest.spyOn(console, 'log').mockImplementation(() => {});
  await act(async () => { render(<App />); });
  expect(mockLogOut).toHaveBeenCalled();
  expect(toast.success).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('loginPending')).toBeNull();
  log.mockRestore();
});
