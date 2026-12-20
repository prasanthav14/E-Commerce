import React, { useState, useEffect, useRef } from 'react';
import './cart.css';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
// import GooglePayButton from "@google-pay/button-react";
import cartCountStore from '../../zustand/store';
import { userStore } from '../../zustand/store';

import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Cart() {

    const [cartData, setCartData] = useState([]);
    const [isLoaded, setIsloaded] = useState(false);
    const [isCartEmpty, setIsCartEmpty] = useState(false);
    const Navigate = useNavigate();
    const category = ["paSystem", "illuminary", "powerSystem"];
    const [cartRefresh, setcartRefresh] = useState(false);
    const qtyRef = useRef(1);
    const [storageData, setStorageData] = useState([]);

    const cartCount = cartCountStore(state => state.cartCount);
    const userData = userStore(state => state.user.data);
    const loginState = userStore(state => state.user.loginState);


    useEffect(() => {

        const cartDataRef = [];
        // const cartQtyRef = [];
        if (localStorage.getItem("item")) {
            const localData = JSON.parse(localStorage.getItem("item"));
            setStorageData(localData);
            // console.log("..................tempObj");
            // console.log(tempObj);

            localData.map(e => {

                cartDataRef.push(e.id);
                // cartQtyRef.push(e.qty)
                return (null);
            })
            setIsCartEmpty(false);
        }
        else {
            setIsCartEmpty(true);
            // console.log("cart Empty")
        }

        // console.log(cartDataRef);
        axios({
            method: 'post',
            url: `${process.env.REACT_APP_SERVER_URL}/cart/readcart`,
            data: { ids: cartDataRef },
            responseType: 'json',
        })
            .then((resp) => {
                // if (resp.status === 200) {
                // console.log("data transfer success @ cart");
                // console.log(resp.data);
                const tempObj = [...resp.data]
                const localData = JSON.parse(localStorage.getItem("item"));
                tempObj.map((e, index) => {

                    // if (localStorage.getItem("e.refId")) {
                    tempObj[index].quantity = parseInt(localData.filter(ele => (ele.id === e.refId))[0].qty);
                    // console.log("localif");
                    // }
                    // else {
                    // tempObj[index].quantity = 1
                    // console.log("localelse");
                    // }
                    return (null);
                })
                // console.log(tempObj);
                setCartData(tempObj);
                setIsloaded(true);

                // }
                // else {
                //     console.log(resp.status + " : " + resp.statusText)
                //     setIsloaded(false);
                //     Navigate(-1);
                // }
            })
            .catch(err => {
                console.log("error api fetch @ cart: ");
                console.log(err);
                setIsloaded(false);
                Navigate(-1);
            })

    }, [cartRefresh]);

    useEffect(() => {
        if (localStorage.getItem("item"))
            cartCount(JSON.parse(localStorage.getItem("item")).length);
        else
            cartCount(0);
    }, [cartRefresh])

    const open = (refId) => {
        Navigate(`/singlepost/${refId}`)
    }

    function handleDelete(refId) {

        if (localStorage.getItem("item")) {
            const tempArr = []
            tempArr.push(...JSON.parse(localStorage.getItem("item")).filter(e => (e.id !== refId)));
            localStorage.removeItem("item");
            if (tempArr.length > 0)
                localStorage.setItem("item", JSON.stringify(tempArr));
            toast.success("Item removed from cart");
        }
        setcartRefresh(prev => (!prev))
    }

    function handleQty(refId, event) {

        const value = parseInt(event.target.value);

        qtyRef.current = value;
        // setQty(value);

        cartData.map(e => {
            if (e.refId === refId)
                e.quantity = qtyRef.current;
            return (null);
        })
        const tempArr = [];
        tempArr.push(...JSON.parse(localStorage.getItem("item")).filter(e => (e.id !== refId)));
        tempArr.push({ id: refId, qty: qtyRef.current });
        localStorage.removeItem("item");
        localStorage.setItem("item", JSON.stringify(tempArr));
        setcartRefresh(prev => (!prev))
        // console.log(cartData);
    }

    function handleCheckout(paymentType, total, storageData) {
        if (total >= 100 && total <= 10000) {
            if (loginState) {
                axios({
                    method: "post",
                    url: `${process.env.REACT_APP_SERVER_URL}/pay/orders`,
                    data: { amount: total, paymentType, cart: storageData },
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
                            "name": userData.name,
                            "email": userData.email,
                            "contact": ""
                        },
                        "notes": {
                            "ItemDetails": JSON.stringify(storageData)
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
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpaySignature: response.razorpay_signature,
                            };
                            await axios({
                                method: "post",
                                url: `${process.env.REACT_APP_SERVER_URL}/pay/paymentstatus`,
                                withCredentials: true,
                                data: {
                                    status: true,
                                    ...data,
                                    date: new Date().toUTCString(),
                                    email: userData.email,
                                    cart: storageData,
                                    amount: total,
                                    paymentType
                                }
                            }).then(response => {

                                alert("Payment Success");
                                toast.success("Payment Success", {
                                    onClose: () => {
                                        // console.log(response);
                                        Navigate("/history/purchase");
                                        localStorage.removeItem("item");
                                    }
                                });
                            }).catch(error => {
                                console.error("Could not save payment status:", error);
                                toast.error("Payment completed, but its status could not be saved. Contact support before retrying.");
                            })
                        },
                    };

                    // redirect: "",
                    // callback_url: "",

                    const paymentObject = new window.Razorpay(options);

                    paymentObject.on('payment.failed', async function (response) {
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
                            url: `${process.env.REACT_APP_SERVER_URL}/pay/paymentstatus`,
                            withCredentials: true,
                            data: {
                                status: false,
                                ...data,
                                date: new Date().toUTCString(),
                                email: userData.email,
                                cart: storageData,
                                amount: total,
                                paymentType
                            }
                        }).then(response => {
                            // console.log(response)
                            alert(`Payment Failed-${data.description}`);
                            toast.error(`Payment Failed-${data.description}`, {
                                onClose: () => {
                                    // console.log(response)
                                }
                            });
                        }).catch(error => {
                            console.error("Could not save failed payment status:", error);
                            toast.error("Payment failed and its status could not be saved.");
                        })
                    });

                    paymentObject.open();
                }).catch(error => {
                    console.error("Could not start checkout:", error);
                    toast.error(error.response && error.response.status === 409
                        ? "Equipment prices changed. Refresh and review your order."
                        : "Could not start checkout. Please try again.");
                })
            }
            else
                Navigate("/login");
        }
        else
            toast.warning("Payments within 100 to 10000 are allowed");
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

    const total = category.reduce((sum, key) =>
        sum + cartData.filter(item => item[key] === true)
            .reduce((categoryTotal, item) => categoryTotal + item.quantity * item.price, 0), 0);
    const labels = { paSystem: "PA systems", illuminary: "Illumination", powerSystem: "Power systems" };

    return (
        <main className="rental-cart">
            <header className="rental-cart-hero">
                <div className="container">
                    <p className="rental-cart-eyebrow">Your selection</p>
                    <h1>Rental cart.</h1>
                    <p>Review your equipment before you check out.</p>
                </div>
            </header>
            <div className="container rental-cart-content">
                {isCartEmpty ?
                    <section className="rental-cart-empty">
                        <p className="rental-cart-eyebrow">Ready when you are</p>
                        <h2>Your cart is empty.</h2>
                        <p>Explore our equipment and find the right setup for your event.</p>
                        <button type="button" className="rental-cart-primary" onClick={() => Navigate("/rent")}>Browse equipment</button>
                    </section>
                    : !isLoaded ? <p className="rental-cart-status" role="status">Loading your cart...</p> :
                    <div className="rental-cart-layout">
                        <div className="rental-cart-items">
                            <div className="rental-cart-section-heading">
                                <div><p className="rental-cart-eyebrow">Your equipment</p><h2>Items in your cart</h2></div>
                                <button type="button" className="rental-cart-link" onClick={() => Navigate("/rent")}>Continue browsing &rarr;</button>
                            </div>
                            {category.map(key => {
                                const items = cartData.filter(item => item[key] === true);
                                if (items.length === 0) return null;
                                return <section className="rental-cart-group" key={key}>
                                    <h3>{labels[key]}</h3>
                                    {items.map(item => (
                                        <article className="rental-cart-item" key={item.refId}>
                                            <button type="button" className="rental-cart-image" aria-label={`View ${item.brand} ${item.modelName}`} onClick={() => open(item.refId)}>
                                                <img src={item.imageUrl} alt="" />
                                            </button>
                                            <div className="rental-cart-item-content">
                                                <div className="rental-cart-item-heading">
                                                    <div>
                                                        <p className="rental-cart-item-category">{item.subCategory}</p>
                                                        <h4><button type="button" className="rental-cart-item-title" onClick={() => open(item.refId)}>{item.brand} - {item.modelName}</button></h4>
                                                        <p className="rental-cart-unit-price">{`Rs. ${item.price}/- each`}</p>
                                                    </div>
                                                    <button type="button" className="rental-cart-remove" aria-label={`Remove ${item.brand} ${item.modelName}`} onClick={() => handleDelete(item.refId)}>Remove</button>
                                                </div>
                                                <div className="rental-cart-item-bottom">
                                                    <label>Quantity
                                                        <select aria-label={`Quantity for ${item.brand} ${item.modelName}`} onChange={event => handleQty(item.refId, event)} value={item.quantity}>
                                                            {Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
                                                        </select>
                                                    </label>
                                                    <div className="rental-cart-line-total"><span>Item total</span><strong>{`Rs. ${item.price * item.quantity}/-`}</strong></div>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </section>;
                            })}
                        </div>
                        <aside className="rental-cart-summary" aria-label="Order summary">
                            <p className="rental-cart-eyebrow">Your order</p>
                            <h2>Order summary</h2>
                            <p className="rental-cart-summary-intro">Choose to pay the full amount or an advance.</p>
                            <div className="rental-cart-summary-line"><span>Total <small>(incl. taxes)</small></span><strong>{`Rs. ${total}/-`}</strong></div>
                            <div className="rental-cart-summary-line"><span>Advance (25%)</span><strong>{`Rs. ${total * .25}/-`}</strong></div>
                            <p className="rental-cart-summary-note">{`With advance payment, the remaining Rs. ${total * .75}/- is due when you return the items.`}</p>
                            <div className="rental-cart-actions">
                                <button type="button" className="rental-cart-primary" onClick={() => handleCheckout("Full Payment", total, storageData)}>Pay total</button>
                                <button type="button" className="rental-cart-secondary" onClick={() => handleCheckout("Advance Payment", total * .25, storageData)}>Pay advance</button>
                            </div>
                        </aside>
                    </div>}
            </div>
        </main>
    )
}

export default Cart;