import React from 'react';
import './about.css';

function About() {
    return (
        <main className="about-page" id="about">
            <header className="about-hero">
                <div className="container">
                    <p className="about-eyebrow">AV Event Solutions</p>
                    <h1>About us.</h1>
                    <p>Thoughtful event solutions, built around your needs.</p>
                </div>
            </header>
            <div className="container about-content">
                <div className="about-heading">
                    <p className="about-eyebrow">What guides us</p>
                    <h2>Our purpose and principles.</h2>
                </div>
                <div className="about-grid">
                    <article className="about-card">
                        <div className="about-card-image"><img src={`${process.env.PUBLIC_URL}/img/vision.png`} alt="" /></div>
                        <div className="about-card-body">
                            <p className="about-card-number">01</p>
                            <h3>Vision</h3>
                            <p>To be the leading and most preferred event solution provider by planning and executing innovative, unique events that offer value for money.</p>
                        </div>
                    </article>
                    <article className="about-card">
                        <div className="about-card-image"><img src={`${process.env.PUBLIC_URL}/img/mission.png`} alt="" /></div>
                        <div className="about-card-body">
                            <p className="about-card-number">02</p>
                            <h3>Mission</h3>
                            <p>To maintain a consistently high level of service, creating a unique standing for our clients and the company throughout.</p>
                        </div>
                    </article>
                    <article className="about-card">
                        <div className="about-card-image"><img src={`${process.env.PUBLIC_URL}/img/value.png`} alt="" /></div>
                        <div className="about-card-body">
                            <p className="about-card-number">03</p>
                            <h3>Values</h3>
                            <ul>
                                <li>Integrity</li>
                                <li>Commitment</li>
                                <li>Customer satisfaction</li>
                                <li>Teamwork</li>
                            </ul>
                        </div>
                    </article>
                </div>
                {process.env.REACT_APP_LINKEDIN && <div className="about-credit">
                    <span>Website developer</span>
                    <button type="button" onClick={() => window.open(`${process.env.REACT_APP_LINKEDIN}`)}>{process.env.REACT_APP_MY_EMAIL || 'Developer profile'}</button>
                </div>}
            </div>
        </main>
    );
}

export default About;
