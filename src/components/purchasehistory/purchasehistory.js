import React, { useState, useEffect } from 'react';
import './purchasehistory.css';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { userStore } from '../../zustand/store';

function Purchasehistory() {
    const { bookorpurchase } = useParams();
    const selector = bookorpurchase === 'purchase' ? 'purchase' : 'booking';
    return <HistoryContent key={selector} selector={selector} />;
}

function HistoryContent({ selector }) {
    const navigate = useNavigate();
    const isPurchase = selector === 'purchase';
    const email = userStore(state => state.user.data.email);
    const loginState = userStore(state => state.user.loginState);
    const [records, setRecords] = useState([]);
    const [items, setItems] = useState([]);
    const [loadState, setLoadState] = useState('loading');
    const [itemError, setItemError] = useState(false);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        setRecords([]);
        setItems([]);
        setItemError(false);
        setLoadState('loading');
        if (!loginState) return () => { active = false; };

        async function fetchHistory() {
            let history;
            try {
                const response = await axios({
                    method: 'post',
                    url: `${process.env.REACT_APP_SERVER_URL}/purchasehistory/${selector === 'purchase' ? 'gethistory' : 'getbookinghistory'}`,
                    data: { entrySelect: 'email', entry: email },
                    withCredentials: true,
                    responseType: 'json'
                });
                if (!active) return;
                history = response.data;
                setRecords(history);
            } catch (error) {
                if (!active) return;
                console.error('Could not load payment history:', error);
                setLoadState('error');
                return;
            }

            if (selector === 'purchase' && history.length > 0) {
                const ids = [...new Set(history.reduce((all, record) => all.concat(record.cart.map(item => item.id)), []))];
                if (ids.length > 0) {
                    try {
                        const response = await axios({
                            method: 'post',
                            url: `${process.env.REACT_APP_SERVER_URL}/cart/readcart`,
                            data: { ids },
                            responseType: 'json'
                        });
                        if (!active) return;
                        setItems(response.data);
                    } catch (error) {
                        if (!active) return;
                        console.error('Could not load history item details:', error);
                        setItemError(true);
                    }
                }
            }
            if (active) setLoadState('loaded');
        }

        fetchHistory();
        return () => { active = false; };
    }, [selector, loginState, email, retry]);

    const title = isPurchase ? 'Purchase History' : 'Booking History';

    return (
        <main className="payment-history">
            <header className="payment-history-hero">
                <div className="container">
                    <p className="payment-history-eyebrow">Your activity</p>
                    <h1>{title}</h1>
                    <p>Your equipment rentals, event bookings and payment details in one place.</p>
                </div>
            </header>
            <div className="container payment-history-content">
                <nav className="payment-history-filters" aria-label="History type">
                    <button type="button" className={`payment-history-filter${isPurchase ? ' is-active' : ''}`} aria-pressed={isPurchase} onClick={() => navigate('/history/purchase')}>Purchase</button>
                    <button type="button" className={`payment-history-filter${!isPurchase ? ' is-active' : ''}`} aria-pressed={!isPurchase} onClick={() => navigate('/history/booking')}>Booking</button>
                </nav>
                {!loginState ?
                    <section className="payment-history-message">
                        <h2>Your history is just a sign-in away.</h2>
                        <p>Sign in to view your rentals, bookings and payments.</p>
                        <button type="button" className="payment-history-primary" onClick={() => navigate('/login')}>Sign in</button>
                    </section>
                    : loadState === 'loading' ? <p className="payment-history-message" role="status">Loading your history...</p>
                        : loadState === 'error' ?
                            <div className="payment-history-message">
                                <p role="alert">Could not load your history. Please try again.</p>
                                <button type="button" className="payment-history-primary" onClick={() => setRetry(value => value + 1)}>Try again</button>
                            </div>
                            : records.length === 0 ?
                                <section className="payment-history-message">
                                    <p className="payment-history-eyebrow">A fresh start</p>
                                    <h2>{isPurchase ? 'No purchases yet.' : 'No bookings yet.'}</h2>
                                    <p>{isPurchase ? 'Find the right equipment for your next event.' : 'Bring your next event to life with us.'}</p>
                                    <button type="button" className="payment-history-primary" onClick={() => navigate(isPurchase ? '/rent' : '/booking')}>{isPurchase ? 'Browse equipment' : 'Book an event'}</button>
                                </section>
                                : <>
                                    <div className="payment-history-heading">
                                        <div><p className="payment-history-eyebrow">Past activity</p><h2>{isPurchase ? 'Your rentals' : 'Your events'}</h2></div>
                                        <p>{records.length} {records.length === 1 ? 'record' : 'records'}</p>
                                    </div>
                                    {itemError && <p className="payment-history-item-error" role="alert">Equipment details could not be loaded. Your payment records are shown below.</p>}
                                    <div className="payment-history-list">
                                        {records.map((record, index) => {
                                            const orderId = record.status ? record.razorpayOrderId : record.order_id;
                                            return (
                                                <article className="payment-history-card" key={`${orderId}-${index}`}>
                                                    <header className="payment-history-card-header">
                                                        <div className="payment-history-order">
                                                            <span className="payment-history-label">Order ID</span>
                                                            <h3>{orderId}</h3>
                                                            <time dateTime={new Date(record.date).toISOString()}>{new Date(record.date).toLocaleString()}</time>
                                                        </div>
                                                        <span className={`payment-history-badge ${record.status ? 'is-paid' : 'is-failed'}`}>{record.status ? 'Payment successful' : 'Payment failed'}</span>
                                                    </header>
                                                    <div className="payment-history-card-body">
                                                        <div className="payment-history-details">
                                                            {isPurchase ? record.cart.map((entry, itemIndex) => {
                                                                const item = items.find(product => product.refId === entry.id);
                                                                return (
                                                                    <div className="payment-history-item" key={`${entry.id}-${itemIndex}`}>
                                                                        {item && <img src={item.imageUrl} alt="" />}
                                                                        <div>
                                                                            <p className="payment-history-item-category">{item ? item.subCategory : 'Equipment details unavailable'}</p>
                                                                            <h4>{item ? `${item.brand} - ${item.modelName}` : `Item ${entry.id}`}</h4>
                                                                            <p className="payment-history-quantity">Quantity: {entry.qty}</p>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            }) :
                                                                <div className="payment-history-event">
                                                                    <p className="payment-history-item-category">Event booking</p>
                                                                    <h4>{record.bookingData.bookingItems.eventName}</h4>
                                                                    <p>{record.bookingData.bookingItems.eventDate} <span aria-hidden="true">&middot;</span> {record.bookingData.bookingItems.eventTime}</p>
                                                                    <button type="button" className="payment-history-link" onClick={() => navigate(`/singlehistory/${orderId}`)}>View booking details <span aria-hidden="true">&rarr;</span></button>
                                                                </div>}
                                                        </div>
                                                        <div className="payment-history-payment">
                                                            <p className="payment-history-payment-type">{record.paymentType}</p>
                                                            <span className="payment-history-label">{record.status ? 'Amount paid' : 'Attempted amount'}</span>
                                                            <p className="payment-history-amount">{`Rs. ${record.amount}/-`}</p>
                                                            {!record.status && <p className="payment-history-failure">{record.description || record.reason}</p>}
                                                        </div>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </>}
            </div>
        </main>
    );
}

export default Purchasehistory;
