import React from 'react';
import { useNavigate } from 'react-router-dom';

function Welcome() {
    const navigate = useNavigate();

    return (
        <section className="home-hero">
            <img className="home-hero-image" src={`${process.env.PUBLIC_URL}/img/cover.jpg`} alt="" />
            <div className="home-hero-shade" />
            <div className="container home-hero-content">
                <p className="home-eyebrow">Sound. Light. Events.</p>
                <h1>Make every moment <span>sound remarkable.</span></h1>
                <p className="home-hero-copy">Sound and lighting solutions for your event, from equipment rental to setup and support.</p>
                <div className="home-actions">
                    <button type="button" className="home-button home-button-primary" onClick={() => navigate('/booking')}>Plan your event <span aria-hidden="true">→</span></button>
                    <button type="button" className="home-button home-button-light" onClick={() => navigate('/aboutus')}>About us</button>
                </div>
            </div>
            <div className="container home-hero-caption"><span>AV EVENT SOLUTIONS</span><span>SET THE STAGE</span></div>
        </section>
    );
}

export default Welcome;
