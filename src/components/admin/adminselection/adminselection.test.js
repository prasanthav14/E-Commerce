import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import AdminSelection from './adminselection';

const mockSetSection = jest.fn();
jest.mock('../../../zustand/store', () => ({
    adminStore: selector => selector({ adminGlobalState: 'Read User', setAdminGlobalState: mockSetSection })
}));

test('marks the active admin section and switches sections', () => {
    render(<AdminSelection />);

    expect(screen.getByRole('button', { name: 'Users & orders' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Edit user' }));
    expect(mockSetSection).toHaveBeenCalledWith('Edit User');
});
