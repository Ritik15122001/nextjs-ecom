// components/PaymentResult.tsx
'use client';
import React from 'react';
import { CheckCircle, XCircle, ShoppingBag, Receipt, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
interface PaymentResultProps {
    isOpen: boolean;
    onClose: () => void;
    status: 'success' | 'failed';
    orderDetails?: {
        orderId: string;
        amount: number;
        paymentId?: string;
        items: Array<{
            name: string;
            quantity: number;
            price: number;
        }>;
        address: {
            fullName: string;
            addressLine1: string;
            city: string;
            state: string;
            pin: string;
            phoneNumber: string;
        };
    };
    // onContinueShopping: () => void;
    onViewOrderDetails: () => void;
}

const PaymentResult: React.FC<PaymentResultProps> = ({
    isOpen,
    onClose,
    status,
    orderDetails,
    // onContinueShopping,
    onViewOrderDetails
}) => {
    if (!isOpen) return null;
    const router = useRouter();
    const onContinueShopping = () => {
        window.location.href = "/"
    };


    const isSuccess = status === 'success';

    return (
        <>
            {/* Overlay */}
            <div className="payment-result-overlay" onClick={onClose} />

            {/* Modal/Screen */}
            <div className="payment-result-container">
                {/* Close button for desktop */}
                <button
                    className="payment-result-close-btn"
                    onClick={onClose}
                    aria-label="Close"
                >
                    <X size={24} />
                </button>

                {/* Content */}
                <div className="payment-result-content">
                    {/* Status Icon */}
                    <div className={`payment-result-icon ${isSuccess ? 'success' : 'failed'}`}>
                        {isSuccess ? (
                            <CheckCircle size={80} />
                        ) : (
                            <XCircle size={80} />
                        )}
                    </div>

                    {/* Status Message */}
                    <div className="payment-result-message">
                        <h2 className="payment-result-title">
                            {isSuccess ? 'Payment Successful!' : 'Payment Failed!'}
                        </h2>
                        <p className="payment-result-subtitle">
                            {isSuccess
                                ? 'Your order has been placed successfully'
                                : 'Something went wrong with your payment'
                            }
                        </p>
                    </div>

                    {/* Order Details (only for success) */}
                    {isSuccess && orderDetails && (
                        <div className="payment-result-order-summary">
                            <div className="order-summary-header">
                                <h3>Order Summary</h3>
                            </div>

                            <div className="order-summary-details">
                                <div className="order-detail-row">
                                    <span className="order-detail-label">Order ID:</span>
                                    <span className="order-detail-value">{orderDetails.orderId}</span>
                                </div>

                                {orderDetails.paymentId && (
                                    <div className="order-detail-row">
                                        <span className="order-detail-label">Payment ID:</span>
                                        <span className="order-detail-value">{orderDetails.paymentId}</span>
                                    </div>
                                )}

                                <div className="order-detail-row">
                                    <span className="order-detail-label">Total Amount:</span>
                                    <span className="order-detail-value">₹{orderDetails.amount.toFixed(2)}</span>
                                </div>

                                <div className="order-detail-row">
                                    <span className="order-detail-label">Items:</span>
                                    <span className="order-detail-value">{orderDetails.items.length} item(s)</span>
                                </div>
                            </div>

                            {/* Delivery Address */}
                            <div className="order-delivery-address">
                                <h4>Delivery Address</h4>
                                <p>
                                    {orderDetails.address.fullName}
                                    {orderDetails.address.addressLine1}
                                    {orderDetails.address.city}, {orderDetails.address.state} - {orderDetails.address.pin}<br />
                                    {orderDetails.address.phoneNumber}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="payment-result-actions">
                        <button
                            className="btn-continue-shopping"
                            onClick={onContinueShopping}
                        >
                            <ShoppingBag size={20} />
                            Continue Shopping
                        </button>
                        {/* 
                        {isSuccess && (
                            <button
                                className="btn-order-details"
                                onClick={onViewOrderDetails}
                            >
                                <Receipt size={20} />
                                View Order Details
                            </button>
                        )} */}

                        {!isSuccess && (
                            <button
                                className="btn-retry-payment"
                                onClick={onClose}
                            >
                                Retry Payment
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default PaymentResult;
