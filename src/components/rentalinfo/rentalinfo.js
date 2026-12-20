import React from 'react';
import './rentalinfo.css';
import { useNavigate } from 'react-router-dom';

const services = [
    { title: 'PA systems', description: 'Sound equipment for voices, music and every moment in between.', image: 'PA.png', path: 'paSystem', number: '01' },
    { title: 'Illumination', description: 'Lighting equipment to set the mood for your event.', image: 'illu.png', path: 'illuminary', number: '02' },
    { title: 'Power systems', description: 'Power equipment to keep your event running.', image: 'power.png', path: 'powerSystem', number: '03' }
];

function RentalInfo() {
    const navigate = useNavigate();

    return (
        <section className="rental-showcase" aria-labelledby="rental-services-heading">
            <div className="container">
                <div className="rental-showcase-heading">
                    <div>
                        <p className="rental-eyebrow">What we offer</p>
                        <h2 id="rental-services-heading">Find your perfect setup.</h2>
                    </div>
                    <p>Explore our rental equipment for sound, lighting and power.</p>
                </div>
                <div className="rental-showcase-grid">
                    {services.map(service => (
                        <article className="rental-service-card" key={service.path}>
                            <div className="rental-service-top">
                                <span className="rental-service-number">{service.number}</span>
                                <img src={`${process.env.PUBLIC_URL}/img/${service.image}`} alt="" loading="lazy" />
                            </div>
                            <div className="rental-service-content">
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                                <button type="button" onClick={() => navigate(`/availability/${service.path}`)}>
                                    Check availability <span aria-hidden="true">↗</span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default RentalInfo;
