import React from 'react';
import exampleImage from 'figma:asset/17d64920ac85ddde72d39c7676c3cff0016222a3.png';
import { ArrowLeft } from 'lucide-react';

interface OrderCancelledProps {
    orderId: string;
    onContinueShopping: () => void;
    onBack: () => void;
}

const OrderCancelled = ({ orderId, onContinueShopping, onBack }: OrderCancelledProps) => {
    // Mock cancelled order data
    const cancelledOrderData = {
        orderNumber: "1501207123-881768",
        totalAmount: "Rs. 165",
        products: [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=200&fit=crop", // Backpack
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=200&h=200&fit=crop", // Notebook
            "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=200&h=200&fit=crop", // School supplies
            "https://images.unsplash.com/photo-1574269909862-7d1cd626a4d3?w=200&h=200&fit=crop"  // Red items
        ]
    };

    return (
        <div className="order-cancelled-container">
            {/* Status Bar */}
            <div className="order-detail-sticky-header">
                <button className="order-detail-back-button" onClick={onBack}>
                    <ArrowLeft size={20} />
                </button>
                <h1 className="order-detail-header-title">Order details</h1>
            </div>

            {/* Main Content */}
            <main className="cancelled-main-content">
                {/* Mobile Layout (original) */}
                <div className="illustration-container">
                    <img
                        src="/example.png"
                        alt="Order Cancelled Illustration"
                        className="cancelled-illustration"
                    />
                </div>

                <div className="cancellation-message">
                    <h2>YOUR ORDER HAS BEEN CANCELLED!!!</h2>
                </div>

                <div className="cancelled-banner">
                    ORDER CANCELLED
                </div>

                <div className="cancelled-products-container">
                    <div className="cancelled-products-grid">
                        {cancelledOrderData.products.map((image, index) => (
                            <div key={index} className="cancelled-product-image">
                                <img src={image} alt={`Cancelled Product ${index + 1}`} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="cancelled-order-details">
                    <div className="cancelled-order-number">{cancelledOrderData.orderNumber}</div>
                    <div className="cancelled-total-amount">Total amount - {cancelledOrderData.totalAmount}</div>
                </div>

                <button className="continue-shopping-btn" onClick={onContinueShopping}>
                    Continue Shopping
                </button>

                {/* Desktop Layout (new two-column design) */}
                <div className="desktop-left-column">
                    <div className="illustration-container">
                        <img
                            src="/example.png"
                            alt="Order Cancelled Illustration"
                            className="cancelled-illustration"
                        />
                    </div>

                    <div className="cancellation-message">
                        <h2>YOUR ORDER HAS BEEN CANCELLED!!!</h2>
                    </div>

                    <div className="cancelled-banner">
                        ORDER CANCELLED
                    </div>
                </div>

                <div className="desktop-right-column">
                    <div className="cancelled-order-card">
                        <div className="cancelled-order-card-header">
                            <h2 className="cancelled-order-card-title">Order Details</h2>
                            <p className="cancelled-order-card-subtitle">Your order has been successfully cancelled</p>
                        </div>

                        <div className="cancelled-products-container">
                            <div className="cancelled-products-grid">
                                {cancelledOrderData.products.map((image, index) => (
                                    <div key={`desktop-${index}`} className="cancelled-product-image">
                                        <img src={image} alt={`Cancelled Product ${index + 1}`} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="cancelled-order-details">
                            <div className="order-detail-row">
                                <span className="order-detail-label">Order Number:</span>
                                <span className="cancelled-order-number">{cancelledOrderData.orderNumber}</span>
                            </div>
                            <div className="order-detail-row">
                                <span className="order-detail-label">Status:</span>
                                <span style={{ color: '#dc3545', fontWeight: 600 }}>Cancelled</span>
                            </div>
                            <div className="order-detail-row">
                                <span className="order-detail-label">Total Amount:</span>
                                <span className="cancelled-total-amount">{cancelledOrderData.totalAmount}</span>
                            </div>
                        </div>

                        <button className="continue-shopping-btn" onClick={onContinueShopping}>
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrderCancelled;
