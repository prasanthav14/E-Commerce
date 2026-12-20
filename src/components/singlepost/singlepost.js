import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import cartCountStore from '../../zustand/store';
import './singlepost.css';

function Singlepost() {
    const { refId } = useParams();
    const navigate = useNavigate();
    const cartCount = cartCountStore(state => state.cartCount);
    const [itemData, setItemData] = useState(null);
    const [loadState, setLoadState] = useState('loading');
    const [cartRefresh, setCartRefresh] = useState(false);

    useEffect(() => {
        let active = true;
        setLoadState('loading');
        setItemData(null);
        axios({
            method: 'post',
            url: `${process.env.REACT_APP_SERVER_URL}/item/readsingleitem`,
            data: { id: refId },
            responseType: 'json'
        })
            .then(response => {
                if (!active) return;
                setItemData(response.data);
                setLoadState(response.data ? 'loaded' : 'not-found');
            })
            .catch(error => {
                if (!active) return;
                console.error('Could not load equipment details:', error);
                setLoadState('error');
            });
        return () => { active = false; };
    }, [refId]);

    useEffect(() => {
        const cart = localStorage.getItem('item');
        cartCount(cart ? JSON.parse(cart).length : 0);
    }, [cartRefresh, cartCount]);

    function addToCart() {
        const cart = localStorage.getItem('item') ? JSON.parse(localStorage.getItem('item')) : [];
        if (!cart.some(item => item.id === itemData.refId)) {
            cart.push({ id: itemData.refId, qty: 1 });
            localStorage.setItem('item', JSON.stringify(cart));
        }
        setCartRefresh(previous => !previous);
        toast.success('Item added to cart');
    }

    const category = itemData && (itemData.paSystem ? 'paSystem' : itemData.illuminary ? 'illuminary' : itemData.powerSystem ? 'powerSystem' : null);
    const itemClass = itemData && (itemData.paSystem ? 'PA System' : itemData.illuminary ? 'Illuminary' : itemData.powerSystem ? 'Power System' : null);
    const itemDate = itemData ? new Date(itemData.refId) : null;
    const tags = itemData && [
        itemData.onStage && 'On Stage',
        itemData.openStage && 'Open Stage',
        itemData.paSystem && 'PA System',
        itemData.illuminary && 'Illuminary',
        itemData.powerSystem && 'Power System'
    ].filter(Boolean);

    return (
        <main className="product-detail">
            <header className="product-detail-hero">
                <div className="container">
                    <p className="product-detail-eyebrow">Equipment rental</p>
                    <h1>Equipment details.</h1>
                    <p>Find the right setup for your next event.</p>
                </div>
            </header>
            <div className="container product-detail-content">
                <button type="button" className="product-detail-back" onClick={() => navigate(category ? `/availability/${category}` : '/rent')}>
                    <span aria-hidden="true">&larr;</span> {category ? 'Back to equipment' : 'Browse equipment'}
                </button>
                {loadState === 'loading' && <p className="product-detail-message" role="status">Loading equipment...</p>}
                {loadState === 'error' && <p className="product-detail-message product-detail-error" role="alert">Could not load equipment. Please refresh the page and try again.</p>}
                {loadState === 'not-found' && <p className="product-detail-message" role="status">This equipment could not be found.</p>}
                {loadState === 'loaded' && itemData &&
                    <>
                        <article className="product-detail-card">
                            <div className="product-detail-image">
                                <img src={itemData.imageUrl} alt={itemData.modelName} />
                            </div>
                            <div className="product-detail-info">
                                <p className="product-detail-eyebrow">{itemData.subCategory || 'Equipment'}</p>
                                <h2>{itemData.brand} - {itemData.modelName}</h2>
                                {tags.length > 0 && <div className="product-detail-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
                                {itemData.breif && <div className="product-detail-description">
                                    {itemData.breif.split('$').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                                </div>}
                                <div className="product-detail-purchase">
                                    <div><span>Rental price</span><p>{`Rs. ${itemData.price}/-`}</p></div>
                                    <button type="button" className="product-detail-primary" onClick={addToCart}>Add to cart</button>
                                </div>
                            </div>
                        </article>
                        <div className="product-detail-sections">
                            <section className="product-detail-panel" aria-labelledby="product-specifications">
                                <p className="product-detail-eyebrow">The details</p>
                                <h2 id="product-specifications">Technical specifications</h2>
                                <dl className="product-detail-specs">
                                    {itemData.subCategory && <div><dt>Category</dt><dd>{itemData.subCategory}</dd></div>}
                                    {itemData.brand && <div><dt>Brand</dt><dd>{itemData.brand}</dd></div>}
                                    {itemData.modelName && <div><dt>Model</dt><dd>{itemData.modelName}</dd></div>}
                                    {itemData.power && itemData.power !== 0 ? <div><dt>Power</dt><dd>{itemData.power}</dd></div> : null}
                                    {itemClass && <div><dt>Item class</dt><dd>{itemClass}</dd></div>}
                                    {itemDate && !Number.isNaN(itemDate.getTime()) && <div><dt>Date</dt><dd><time dateTime={itemDate.toISOString()}>{itemDate.toLocaleString()}</time></dd></div>}
                                </dl>
                            </section>
                            <section className="product-detail-panel" aria-labelledby="product-reviews">
                                <p className="product-detail-eyebrow">Customer feedback</p>
                                <h2 id="product-reviews">Reviews</h2>
                                <p className="product-detail-review-note">Reviews are currently unavailable. You cannot submit a review at this time.</p>
                            </section>
                        </div>
                    </>}
            </div>
        </main>
    );
}

export default Singlepost;
