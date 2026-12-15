import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import './checkavailability.css';
import cartCountStore from '../../zustand/store';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const categories = [
    { key: "paSystem", label: "PA systems" },
    { key: "illuminary", label: "Illumination" },
    { key: "powerSystem", label: "Power systems" }
];

function Checkavailability() {
    const navigate = useNavigate();
    const { selector } = useParams();
    const activeCategory = categories.find(category => category.key === selector) || categories[0];
    const [loadState, setLoadState] = useState("loading");
    const [itemData, setItemData] = useState([]);
    const [cartRefresh, setCartRefresh] = useState(false);
    const cartCount = cartCountStore(state => state.cartCount);

    useEffect(() => {
        let active = true;
        axios({
            method: "get",
            url: `${process.env.REACT_APP_SERVER_URL}/item/readitem`
        })
            .then(response => {
                if (!active) return;
                setItemData(response.data);
                setLoadState("loaded");
            })
            .catch(error => {
                if (!active) return;
                console.error("Could not load available items:", error);
                setLoadState("error");
            });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (localStorage.getItem("item"))
            cartCount(JSON.parse(localStorage.getItem("item")).length);
        else
            cartCount(0);
    }, [cartRefresh, cartCount]);

    function addToCart(refId) {
        const cart = localStorage.getItem("item") ? JSON.parse(localStorage.getItem("item")) : [];
        if (!cart.some(item => item.id === refId)) {
            cart.push({ id: refId, qty: 1 });
            localStorage.setItem("item", JSON.stringify(cart));
        }
        setCartRefresh(previous => !previous);
        toast.success("Item added to cart");
    }

    const visibleItems = itemData.filter(item =>
        categories.every(category => item[category.key] === (category.key === activeCategory.key))
    );

    return (
        <main className="availability-page">
            <div className="availability-hero">
                <div className="container">
                    <p className="availability-eyebrow">Equipment rental</p>
                    <h1>Find the right equipment.</h1>
                    <p>Explore sound, lighting and power for your next event.</p>
                </div>
            </div>

            <section className="container availability-content" aria-labelledby="availability-heading">
                <nav className="availability-filters" aria-label="Equipment categories">
                    {categories.map(category => (
                        <button key={category.key} type="button"
                            className={`availability-filter${category.key === activeCategory.key ? ' is-active' : ''}`}
                            aria-pressed={category.key === activeCategory.key}
                            onClick={() => navigate(`/availability/${category.key}`)}>
                            {category.label}
                        </button>
                    ))}
                </nav>

                <div className="availability-section-heading">
                    <div>
                        <p className="availability-eyebrow">Browse the collection</p>
                        <h2 id="availability-heading">{activeCategory.label}</h2>
                    </div>
                    {loadState === "loaded" && <p>{visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}</p>}
                </div>

                {loadState === "loading" && <p className="availability-message" role="status">Loading equipment...</p>}
                {loadState === "error" && <p className="availability-message availability-error" role="alert">Could not load equipment. Please refresh the page and try again.</p>}
                {loadState === "loaded" && visibleItems.length === 0 &&
                    <p className="availability-message">No equipment found in this category.</p>}

                {loadState === "loaded" && visibleItems.length > 0 &&
                    <div className="availability-grid">
                        {visibleItems.map(item => (
                            <article className="availability-card" key={item.refId}>
                                <button type="button" className="availability-card-image"
                                    aria-label={`View ${item.brand} ${item.modelName}`}
                                    onClick={() => navigate(`/singlepost/${item.refId}`)}>
                                    <img src={item.imageUrl} alt="" loading="lazy" />
                                </button>
                                <div className="availability-card-body">
                                    <p className="availability-card-category">{item.subCategory}</p>
                                    <h3>
                                        <button type="button" className="availability-card-title"
                                            onClick={() => navigate(`/singlepost/${item.refId}`)}>
                                            {item.brand} - {item.modelName}
                                        </button>
                                    </h3>
                                    <p className="availability-card-description">{item.breif}</p>
                                    <div className="availability-card-footer">
                                        <div>
                                            <span className="availability-price-label">Rental price</span>
                                            <p className="availability-price">{`Rs. ${item.price}/-`}</p>
                                        </div>
                                        <button type="button" className="availability-cart-button"
                                            onClick={() => addToCart(item.refId)}>Add to cart</button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>}
            </section>
        </main>
    );
}

export default Checkavailability;
