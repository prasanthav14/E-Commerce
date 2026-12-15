import React from 'react';
import { useNavigate } from 'react-router-dom';

function BookingInfo() {
    const navigate = useNavigate();

    return (
        <section className="home-booking" id="rental">
            <div className="container">
                <div className="home-booking-panel">
                    <div className="home-booking-copy">
                        <p className="home-eyebrow">Your event, made easier</p>
                        <h2>Let’s bring your event to life.</h2>
                        <p>Tell us what you need and start planning sound, lighting and power for your occasion.</p>
                        <button type="button" className="home-button home-button-primary" onClick={() => navigate('/booking')}>Start a booking <span aria-hidden="true">→</span></button>
                    </div>
                    <div className="home-booking-visual">
                        <img src={`${process.env.PUBLIC_URL}/img/booking_cover.jpg`} alt="" loading="lazy" />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default BookingInfo;
