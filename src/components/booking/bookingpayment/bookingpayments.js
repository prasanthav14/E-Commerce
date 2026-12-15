import React, { useEffect } from "react";
import "./bookingpayments.css"
import { useNavigate } from 'react-router-dom';
import { userStore, bookingDataStore, bookingStore } from '../../../zustand/store';
import axios from "axios";

import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Bookingpayments() {

    const bookingData = bookingDataStore(state => state.bookingData);

    const setGlobalState = bookingStore(state => state.setGlobalState);
    const bookingGlobalState = bookingDataStore(state => state.bookingGlobalState);

    const userData = userStore(state => state.user.data);
    const loginState = userStore(state => state.user.loginState);

    const CatogoryArr = ["PA System", "Illuminary", "Power System"]

    const Navigate = useNavigate();

    useEffect(() => {
        // console.log(bookingGlobalState);
        // console.log(bookingData);
    }, [bookingData, bookingGlobalState])

    function handleCheckout(paymentType, total, bookingData) {
        if (loginState) {
            axios({
                method: "post",
                url: `${process.env.REACT_APP_SERVER_URL}/pay/booking`,
                data: { amount: total, paymentType, bookingData },
                withCredentials: true
            }).then(resp => {
                // console.log(resp);

                const options = {
                    "key": `${process.env.REACT_APP_RAZOR_KEY}`, // Enter the Key ID generated from the Dashboard
                    "amount": resp.data.amount,
                    "currency": resp.data.currency,
                    "name": "AV Event Solutions",
                    "description": "Payment agianst item rental",
                    "image": `${process.env.PUBLIC_URL}/img/avlogoed.png`,
                    "order_id": resp.data.id, //This is a sample Order ID. Pass the `id` obtained in the response of Step 1
                    "prefill": {
                        "name": `${userData.fName} ${userData.lName}`,
                        "email": userData.email,
                        "contact": ""
                    },
                    "theme": { "color": "#F05151" },
                    "timeout": 180,
                    "readonly": { contact: "false", email: "true", name: "true" },
                    "config": {    // sequence: ["block.hdfc", "block.other"],
                        preferences: {
                            show_default_blocks: true // Should Checkout show its default blocks?
                            // },
                        }
                    },
                    "handler": async function (response) {
                        const data = {
                            razorpayOrderId: response.razorpay_order_id,
                            razorpaySignature: response.razorpay_signature,
                            razorpayPaymentId: response.razorpay_payment_id
                        };
                        // console.log(response)
                        await axios({
                            method: "post",
                            url: `${process.env.REACT_APP_SERVER_URL}/pay/bookingpaymentstatus`,
                            withCredentials: true,
                            data: {
                                status: true,
                                ...data,
                                date: new Date().toUTCString(),
                                email: userData.email,
                                bookingData,
                                amount: total,
                                paymentType
                            }
                        }).then(response => {
                            alert("Payment Success");
                            toast.success("Payment Success", {
                                onClose: () => {
                                    // console.log(response);
                                    Navigate("/history/booking");
                                    setGlobalState("personal");
                                }
                            });
                        }).catch(error => {
                            console.error("Could not save booking payment status:", error);
                            toast.error("Payment completed, but its status could not be saved. Contact support before retrying.");
                        })
                    },
                };
                // console.log(options);

                // redirect: "",
                // callback_url: "",

                const paymentObject = new window.Razorpay(options);

                paymentObject.on('payment.failed', async function (response) {
                    // console.log(response)
                    const data = {
                        // code: response.error,
                        description: response.error.description,
                        // source: response.error,
                        // step: response.error,
                        reason: response.error.reason,
                        order_id: response.error.metadata.order_id,
                        razorpayPaymentId: response.error.metadata.payment_id
                    };

                    await axios({
                        method: "post",
                        url: `${process.env.REACT_APP_SERVER_URL}/pay/bookingpaymentstatus`,
                        withCredentials: true,
                        data: {
                            status: false,
                            ...data,
                            date: new Date().toUTCString(),
                            email: userData.email,
                            bookingData,
                            amount: total,
                            paymentType
                        }
                    }).then(response => {
                        alert(`Payment Failed-${data.description}`);
                        toast.error(`Payment Failed-${data.description}`, {
                            onClose: () => {
                                // console.log(response)
                            }
                        });
                    }).catch(error => {
                        console.error("Could not save failed booking payment status:", error);
                        toast.error("Payment failed and its status could not be saved.");
                    })
                });

                paymentObject.open();
            }).catch(error => {
                console.error("Could not start booking checkout:", error);
                toast.error(error.response && error.response.status === 409
                    ? "Equipment prices changed. Refresh and review your order."
                    : "Could not start checkout. Please try again.");
            })
        }
        else
            Navigate("/login");
    }

    const loadScript = (src) => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    };

    useEffect(() => {
        loadScript(`${process.env.REACT_APP_RAZOR_SCRIPT}`);
    }, []);

    return (
        <div className="booking-review-layout">
            <section className="booking-review-panel" aria-labelledby="booking-review-heading">
                <p className="booking-eyebrow">Almost there</p>
                <h2 id="booking-review-heading">Review your booking</h2>
                <div className="booking-review-section">
                    <h3>Event details</h3>
                    <p className="booking-review-event">{bookingData.bookingItems.eventName}</p>
                    <p>{`Date: ${bookingData.bookingItems.eventDate}`}</p>
                    <p>{`Time: ${bookingData.bookingItems.eventTime}`}</p>
                    <p>{`Type: ${bookingData.bookingItems.onstage ? "On-stage Event" : bookingData.bookingItems.openstage ? "Open-stage Event" : ""}`}</p>
                </div>
                <div className="booking-address-grid">
                    <section className="booking-review-section">
                        <h3>Contact address</h3>
                        <p>{`${bookingData.contactData.fName} ${bookingData.contactData.lName}`}</p>
                        <p>{`${bookingData.contactData.place}, ${bookingData.contactData.district} dist.`}</p>
                        <p>{bookingData.contactData.phone}</p>
                        <p>{bookingData.contactData.email}</p>
                    </section>
                    <section className="booking-review-section">
                        <h3>Billing address</h3>
                        <p>{`${bookingData.contactData.billingfName} ${bookingData.contactData.billinglName}`}</p>
                        <p>{`${bookingData.contactData.billingplace}, ${bookingData.contactData.billingdistrict} dist.`}</p>
                        <p>{bookingData.contactData.billingphone}</p>
                        <p>{bookingData.contactData.billingemail}</p>
                    </section>
                </div>
                <section className="booking-review-section">
                    <h3>Requirements</h3>
                    {bookingData.bookingItems.pasystem && <p>{`PA Wattage: ${bookingData.bookingItems.pawattage}`}</p>}
                    {CatogoryArr.map(cat => {
                        const filteredArr = bookingData.bookingItems.items.filter(item => item.category === cat);
                        return filteredArr.length > 0 && (
                            <div className="booking-review-category" key={cat}>
                                <h4>{cat}</h4>
                                <table className="booking-review-table">
                                    <thead><tr><th>Item</th><th>Qty</th></tr></thead>
                                    <tbody>{filteredArr.map((item, index) =>
                                        <tr key={`${item.subCategory}-${index}`}><td>{item.subCategory}</td><td>{item.qty}</td></tr>
                                    )}</tbody>
                                </table>
                            </div>
                        );
                    })}
                </section>
                <section className="booking-review-section">
                    <h3>Comments</h3>
                    <p className="booking-review-comments">{bookingData.bookingItems.comments}</p>
                </section>
            </section>
            <aside className="booking-summary" aria-label="Booking payment summary">
                <p className="booking-eyebrow">Your booking</p>
                <h2>Payment summary</h2>
                <p className="booking-summary-intro">Choose to pay the full amount or an advance.</p>
                <div className="booking-summary-line"><span>Total <small>(incl. taxes)</small></span><strong>{`Rs. ${bookingData.amount}/-`}</strong></div>
                <div className="booking-summary-line"><span>Advance (25%)</span><strong>{`Rs. ${bookingData.amount * .25}/-`}</strong></div>
                <p className="booking-summary-note">{`With advance payment, the remaining Rs. ${bookingData.amount * .75}/- is due after the program.`}</p>
                <div className="booking-summary-actions">
                    <button type="button" className="booking-primary" onClick={() => handleCheckout("Full Payment", bookingData.amount, bookingData)}>Pay total</button>
                    <button type="button" className="booking-secondary" onClick={() => handleCheckout("Advance Payment", bookingData.amount * .25, bookingData)}>Pay advance</button>
                </div>
            </aside>
        </div>
    )
}

export default Bookingpayments;