import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { userStore } from '../../zustand/store';
import './singlehistory.css';

const categories = ['PA System', 'Illuminary', 'Power System'];

function Singlehistory() {
    const { orderid } = useParams();
    const navigate = useNavigate();
    const loginState = userStore(state => state.user.loginState);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [loadState, setLoadState] = useState('loading');

    useEffect(() => {
        let active = true;
        setBookingDetails(null);
        setLoadState('loading');
        if (!loginState) return () => { active = false; };

        axios({
            method: 'post',
            url: `${process.env.REACT_APP_SERVER_URL}/purchasehistory/getsinglebookinghistory`,
            data: { orderid },
            withCredentials: true,
            responseType: 'json'
        })
            .then(response => {
                if (!active) return;
                setBookingDetails(response.data[0] || null);
                setLoadState(response.data.length ? 'loaded' : 'not-found');
            })
            .catch(error => {
                if (!active) return;
                console.error('Could not load booking details:', error);
                setLoadState('error');
            });
        return () => { active = false; };
    }, [loginState, orderid]);

    const booking = bookingDetails && bookingDetails.bookingData.bookingItems;
    const contact = bookingDetails && bookingDetails.bookingData.contactData;

    return (
        <main className="booking-history-detail">
            <header className="booking-history-hero">
                <div className="container">
                    <p className="booking-history-eyebrow">Your activity</p>
                    <h1>Booking details.</h1>
                    <p>Review your event, requirements and payment information.</p>
                </div>
            </header>
            <div className="container booking-history-content">
                <button type="button" className="booking-history-back" onClick={() => navigate('/history/booking')}><span aria-hidden="true">&larr;</span> Back to booking history</button>
                {!loginState ?
                    <section className="booking-history-message">
                        <h2>Sign in to view your booking.</h2>
                        <button type="button" className="booking-history-primary" onClick={() => navigate('/login')}>Sign in</button>
                    </section>
                    : loadState === 'loading' ? <p className="booking-history-message" role="status">Loading booking details...</p>
                        : loadState === 'error' ? <p className="booking-history-message booking-history-error" role="alert">Could not load booking details. Please refresh the page and try again.</p>
                            : loadState === 'not-found' ? <p className="booking-history-message" role="status">Booking not found or unavailable.</p>
                                : bookingDetails && (
                                    <div className="booking-history-layout">
                                        <article className="booking-history-card">
                                            <div className="booking-history-card-header">
                                                <div>
                                                    <p className="booking-history-eyebrow">Event booking</p>
                                                    <h2>{booking.eventName}</h2>
                                                    <p className="booking-history-order">{`Order ID: ${bookingDetails.status ? bookingDetails.razorpayOrderId : bookingDetails.order_id}`}</p>
                                                    <p className="booking-history-order">{new Date(bookingDetails.date).toLocaleString()}</p>
                                                </div>
                                                <span className={`booking-history-badge ${bookingDetails.status ? 'is-paid' : 'is-failed'}`}>{bookingDetails.status ? 'Payment successful' : 'Payment failed'}</span>
                                            </div>
                                            <div className="booking-history-card-body">
                                                <section className="booking-history-section">
                                                    <h3>Event details</h3>
                                                    <p>{`Date: ${booking.eventDate}`}</p>
                                                    <p>{`Time: ${booking.eventTime}`}</p>
                                                    <p>{`Type: ${booking.onstage ? 'On-stage Event' : booking.openstage ? 'Open-stage Event' : ''}`}</p>
                                                </section>
                                                <div className="booking-history-addresses">
                                                    <section className="booking-history-section">
                                                        <h3>Contact address</h3>
                                                        <p>{`${contact.fName} ${contact.lName}`}</p>
                                                        <p>{`${contact.place}, ${contact.district} dist.`}</p>
                                                        <p>{contact.phone}</p>
                                                        <p>{contact.email}</p>
                                                    </section>
                                                    <section className="booking-history-section">
                                                        <h3>Billing address</h3>
                                                        <p>{`${contact.billingfName} ${contact.billinglName}`}</p>
                                                        <p>{`${contact.billingplace}, ${contact.billingdistrict} dist.`}</p>
                                                        <p>{contact.billingphone}</p>
                                                        <p>{contact.billingemail}</p>
                                                    </section>
                                                </div>
                                                <section className="booking-history-section">
                                                    <h3>Requirements</h3>
                                                    {booking.pasystem && <p>{`PA Wattage: ${booking.pawattage}`}</p>}
                                                    {categories.map(category => {
                                                        const items = booking.items.filter(item => item.category === category);
                                                        return items.length > 0 && (
                                                            <div className="booking-history-category" key={category}>
                                                                <h4>{category}</h4>
                                                                <table className="booking-history-table">
                                                                    <thead><tr><th>Item</th><th>Qty</th></tr></thead>
                                                                    <tbody>{items.map((item, index) => <tr key={`${item.subCategory}-${index}`}><td>{item.subCategory}</td><td>{item.qty}</td></tr>)}</tbody>
                                                                </table>
                                                            </div>
                                                        );
                                                    })}
                                                </section>
                                                <section className="booking-history-section">
                                                    <h3>Comments</h3>
                                                    <p className="booking-history-comments">{booking.comments}</p>
                                                </section>
                                            </div>
                                        </article>
                                        <aside className="booking-history-payment" aria-label="Payment details">
                                            <p className="booking-history-eyebrow">Your payment</p>
                                            <h2>Payment details</h2>
                                            <p className="booking-history-payment-type">{bookingDetails.paymentType}</p>
                                            <span className="booking-history-label">{bookingDetails.status ? 'Amount paid' : 'Attempted amount'}</span>
                                            <p className="booking-history-amount">{`Rs. ${bookingDetails.amount}/-`}</p>
                                            {!bookingDetails.status && <div className="booking-history-failure"><p>{bookingDetails.reason}</p><p>{bookingDetails.description}</p></div>}
                                            {bookingDetails.status && bookingDetails.paymentType === 'Advance Payment' && <p className="booking-history-due">{`To be paid: Rs. ${bookingDetails.amount * 3}/-`}</p>}
                                            <dl className="booking-history-payment-ids">
                                                <div><dt>Payment ID</dt><dd>{bookingDetails.razorpayPaymentId}</dd></div>
                                                {bookingDetails.status && <div><dt>Signature</dt><dd>{bookingDetails.razorpaySignature}</dd></div>}
                                            </dl>
                                        </aside>
                                    </div>
                                )}
            </div>
        </main>
    );
}

export default Singlehistory;
