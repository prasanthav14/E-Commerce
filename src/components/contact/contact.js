import React from 'react';

function Contact() {
    const mapUrl = process.env.REACT_APP_MAP_URL;

    return (
        <section className="home-contact">
            <div className="container home-contact-grid">
                <div className="home-contact-copy">
                    <p className="home-eyebrow">Find us</p>
                    <h2>Let’s make something memorable.</h2>
                    <p>Find AV Light and Sound in Kariyad, Nedumbassery, Ernakulam, Kerala.<br />Proprietor: Mr. Venu AG</p>
                    <a href="mailto:prasanthav14@gmail.com">Get in touch <span aria-hidden="true">↗</span></a>
                </div>
                <div className="home-contact-map">
                    {mapUrl ?
                        <iframe title="Locate on map" allowFullScreen loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade" src={mapUrl} /> :
                        <div className="home-map-placeholder"><span>AV LIGHT AND SOUND</span><strong>Kariyad, Nedumbassery</strong><small>Ernakulam, Kerala</small></div>}
                </div>
            </div>
        </section>
    );
}

export default Contact;
