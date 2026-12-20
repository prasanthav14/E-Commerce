import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPage.css';

import AdminSelection from '../../components/admin/adminselection/adminselection';
import AddItem from '../../components/admin/addItem/additem';
import UserData from '../../components/admin/userdata/userdata';
import AddAdmin from '../../components/admin/addadmin/addadmin';
// import Carousal from '../../components/carousal/carousal';
import Head from '../../components/head/head'
import Footer from '../../components/footer/footer'
import Loader from '../../components/loader/loader';

import { adminStore } from '../../zustand/store';

function AdminPage() {

  const adminGlobalState = adminStore(state => state.adminGlobalState);
  const [authorized, setAuthorized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    axios.get(`${process.env.REACT_APP_SERVER_URL}/auth/authorize`, { withCredentials: true })
      .then(response => {
        if (!active) return;
        if (response.data && response.data.isAdmin) {
          setAuthorized(true);
        } else {
          toast.error("Admin access required");
          navigate("/");
        }
      })
      .catch(error => {
        if (!active) return;
        console.error("Admin authorization failed:", error);
        if (error.response && error.response.status === 401) {
          navigate("/login");
        } else {
          toast.error(error.response && error.response.status === 403
            ? "Admin access required"
            : "Could not verify admin access");
          navigate("/");
        }
      });
    return () => { active = false; };
  }, [navigate]);

  return (
    <>
     {/* <React.StrictMode> */}
      <Head />
      {/* <Carousal /> */}
      {authorized ? <main className="admin-dashboard">
        <div className="container">
          <div className="admin-dashboard-heading">
            <p className="admin-dashboard-eyebrow">Management</p>
            <h1>Admin dashboard</h1>
            <p>Manage your inventory, users and orders.</p>
          </div>
          <AdminSelection/>
        </div>
        {adminGlobalState==="Add Item" ? <AddItem/> : adminGlobalState==="Read User" ? <UserData/> : adminGlobalState==="Edit User" ? <AddAdmin/> : null}
      </main> : <Loader/>}
      
      {/* </> */}
      <Footer/>
     {/* </React.StrictMode> */}
    </>
  );
}

export default AdminPage;
