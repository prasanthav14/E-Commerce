import React from 'react';
import { act, render, screen } from '@testing-library/react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AdminPage from './AdminPage';

jest.mock('axios');
jest.mock('react-router-dom', () => ({ useNavigate: jest.fn() }));
jest.mock('react-toastify', () => ({ toast: { error: jest.fn() } }));
jest.mock('../../zustand/store', () => ({
  adminStore: selector => selector({ adminGlobalState: 'Add Item' })
}));
jest.mock('../../components/head/head', () => () => null);
jest.mock('../../components/footer/footer', () => () => null);
jest.mock('../../components/loader/loader', () => () => <div>Loading</div>);
jest.mock('../../components/admin/adminselection/adminselection', () => () => <div>Admin controls</div>);
jest.mock('../../components/admin/addItem/additem', () => () => <div>Admin form</div>);
jest.mock('../../components/admin/userdata/userdata', () => () => null);
jest.mock('../../components/admin/addadmin/addadmin', () => () => null);

beforeEach(() => {
  jest.clearAllMocks();
  useNavigate.mockReturnValue(jest.fn());
});

test('does not render admin controls when the backend denies access', async () => {
  let rejectAuthorization;
  axios.get.mockReturnValue(new Promise((resolve, reject) => { rejectAuthorization = reject; }));
  const navigate = useNavigate();

  render(<AdminPage />);

  expect(screen.queryByText('Admin controls')).toBeNull();
  await act(async () => { rejectAuthorization({ response: { status: 403 } }); });
  expect(navigate).toHaveBeenCalledWith('/');
  expect(screen.queryByText('Admin form')).toBeNull();
});

test('does not render admin controls when the authorization response marks the user as non-admin', async () => {
  let resolveAuthorization;
  axios.get.mockReturnValue(new Promise(resolve => { resolveAuthorization = resolve; }));
  const navigate = useNavigate();

  render(<AdminPage />);

  await act(async () => { resolveAuthorization({ data: { isAdmin: 0 } }); });
  expect(navigate).toHaveBeenCalledWith('/');
  expect(screen.queryByText('Admin controls')).toBeNull();
  expect(screen.queryByText('Admin form')).toBeNull();
});

test('renders admin controls only after backend authorization', async () => {
  let resolveAuthorization;
  axios.get.mockReturnValue(new Promise(resolve => { resolveAuthorization = resolve; }));

  render(<AdminPage />);

  expect(screen.queryByText('Admin controls')).toBeNull();
  await act(async () => { resolveAuthorization({ data: { isAdmin: true } }); });
  expect(screen.getByText('Admin controls')).toBeTruthy();
  expect(screen.getByText('Admin form')).toBeTruthy();
  expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/auth/authorize'), { withCredentials: true });
});
