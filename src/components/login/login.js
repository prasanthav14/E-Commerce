import React from 'react';
import './login.css';

function Login() {

    function handleGoogleLogin() {
        sessionStorage.setItem('loginPending', 'true');
        window.open(`${process.env.REACT_APP_SERVER_URL}/auth/google`, "_self");
    }

    return (
        <main className="sign-in-page">
            <header className="sign-in-hero">
                <div className="container">
                    <p className="sign-in-eyebrow">Your account</p>
                    <h1>Welcome back.</h1>
                    <p>Sign in to manage your rentals and event bookings.</p>
                </div>
            </header>
            <div className="container sign-in-content">
                <section className="sign-in-card" aria-labelledby="sign-in-heading">
                    <p className="sign-in-eyebrow">AV Event Solutions</p>
                    <h2 id="sign-in-heading">Sign in</h2>
                    <p>Continue with your Google account to get started.</p>
                    {process.env.REACT_APP_LOGIN_IMG_URL && <img src={process.env.REACT_APP_LOGIN_IMG_URL} alt="" />}
                    <button type="button" onClick={handleGoogleLogin}>Sign in with Google</button>
                </section>
            </div>
        </main>
    )
}

export default Login;