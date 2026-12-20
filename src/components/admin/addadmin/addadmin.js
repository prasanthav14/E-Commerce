import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

function AddAdmin() {
    const [email, setEmail] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchState, setSearchState] = useState("idle");
    const [entrySelect, setEntrySelect] = useState("fName");
    const [entry, setEntry] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSearchState("loading");
        setSelectedUser(null);
        setEntrySelect("fName");
        setEntry("");
        try {
            const response = await axios({
                method: 'post',
                url: `${process.env.REACT_APP_SERVER_URL}/auth/admin`,
                data: { emailId: email },
                withCredentials: true,
                responseType: 'json'
            });
            setSelectedUser(response.data.user);
            setSearchState(response.data.user ? "found" : "empty");
        } catch (error) {
            console.error("Error fetching user:", error);
            setSearchState("error");
        }
    };

    const handleFieldChange = (event) => {
        const field = event.target.value;
        setEntrySelect(field);
        setEntry(field === "isAdmin" ? selectedUser.isAdmin === true : "");
    };

    const handleUpdate = async () => {
        setIsSaving(true);
        try {
            await axios({
                method: 'patch',
                url: `${process.env.REACT_APP_SERVER_URL}/auth/admin`,
                data: { email: selectedUser.email, entrySelect, entry },
                withCredentials: true,
                responseType: 'json'
            });
            setSelectedUser(previous => ({ ...previous, [entrySelect]: entry }));
            toast.success("User updated");
            if (entrySelect !== "isAdmin") setEntry("");
        } catch (error) {
            console.error("Error updating user:", error);
            toast.error("Error updating user");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="container">
            <section className="admin-card">
                <h2>Edit user</h2>
                <p className="text-muted">Find a user by email to update their details or admin access.</p>
                <form onSubmit={handleSubmit} className="col-lg-6 col-md-8">
                    <label htmlFor="admin-user-email">User email</label>
                    <input required onChange={event => setEmail(event.target.value)} value={email}
                        type="email" className="form-control" id="admin-user-email" placeholder="name@example.com" />
                    <button disabled={searchState === "loading"} type="submit" className="btn btn-primary mt-3">
                        {searchState === "loading" ? "Searching..." : "Find user"}
                    </button>
                </form>

                {searchState === "loading" && <p className="admin-empty" role="status">Searching for user...</p>}
                {searchState === "empty" && <p className="admin-empty" role="status">No user found for that email.</p>}
                {searchState === "error" && <p className="alert alert-danger mt-3" role="alert">Could not load the user. Please try again.</p>}

                {selectedUser && <div className="col-lg-8 mt-4">
                    <h3>User details</h3>
                    <div className="admin-table-wrap" role="region" aria-label="User details table" tabIndex={0}>
                        <table className="admin-table">
                            <thead><tr><th>First name</th><th>Last name</th><th>Email</th><th>Admin</th></tr></thead>
                            <tbody><tr>
                                <td>{selectedUser.fName}</td><td>{selectedUser.lName}</td>
                                <td>{selectedUser.email}</td><td>{selectedUser.isAdmin ? "Yes" : "No"}</td>
                            </tr></tbody>
                        </table>
                    </div>
                    <div className="row g-3 mt-2">
                        <div className="col-md-6">
                            <label htmlFor="admin-user-field">Field to update</label>
                            <select id="admin-user-field" value={entrySelect} onChange={handleFieldChange} className="form-select">
                                <option value="fName">First name</option>
                                <option value="lName">Last name</option>
                                <option value="imgUrl">Image URL</option>
                                <option value="isAdmin">Admin access</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            {entrySelect === "isAdmin" ?
                                <div className="form-check form-switch mt-4">
                                    <input id="admin-access" className="form-check-input" type="checkbox"
                                        checked={entry === true} onChange={event => setEntry(event.target.checked)} />
                                    <label className="form-check-label" htmlFor="admin-access">Admin access {entry ? "on" : "off"}</label>
                                </div> :
                                <>
                                    <label htmlFor="admin-user-value">New value</label>
                                    <input id="admin-user-value" type="text" value={entry} onChange={event => setEntry(event.target.value)}
                                        className="form-control" placeholder="Enter a new value" />
                                </>}
                        </div>
                    </div>
                    <button disabled={isSaving} onClick={handleUpdate} type="button" className="btn btn-primary mt-3">
                        {isSaving ? "Saving..." : "Save changes"}
                    </button>
                </div>}
            </section>
        </div>
    );
}

export default AddAdmin;
