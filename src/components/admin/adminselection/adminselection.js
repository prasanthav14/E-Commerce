import React from 'react';
import { adminStore } from '../../../zustand/store';

function AdminSelection() {
    const activeSection = adminStore(state => state.adminGlobalState);
    const setAdminGlobalState = adminStore(state => state.setAdminGlobalState);
    const sections = [
        { value: "Add Item", label: "Add item" },
        { value: "Read User", label: "Users & orders" },
        { value: "Edit User", label: "Edit user" }
    ];

    return (
        <nav className="admin-navigation" aria-label="Admin sections">
            {sections.map(section => (
                <button key={section.value} type="button"
                    className={`admin-navigation-button${activeSection === section.value ? ' is-active' : ''}`}
                    aria-pressed={activeSection === section.value}
                    onClick={() => setAdminGlobalState(section.value)}>
                    {section.label}
                </button>
            ))}
        </nav>
    )
}

export default AdminSelection;
