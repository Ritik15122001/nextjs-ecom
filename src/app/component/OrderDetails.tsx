//@ts-ignore
//@ts-nocheck
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Download, MapPin, Phone, User as UserIcon, X, FileText } from 'lucide-react';
import { getOrderSummary, downloadInvoice } from '../services/api';
import { useRouter } from 'next/navigation';
import HelpSupport from './Support';

// Define the interfaces for the API response
interface ApiOrderItem {
    productId: number;
    productName: string;
    displayUrl: string;
    shortDescription: string;
    unitPrice: number;
    discount: number;
    quantity: number;
    discountedPrice: number;
    rating: number | null;
    review: string | null;
    gst: number;
}

interface ApiPaymentDetail {
    name: string;
    info: string | null;
    value: number;
    discountedValue: string | null;
    color: string | null;
}

interface ApiOrderResponse {
    order: {
        customerName: string;
        phoneNumber: string;
        address: string;
        orderId: string;
        orderDate: string;
        quantity: number;
        totalAmount: number;
        orderStatus: string;
        paymentStatus: string;
        paymentMode: string;
        deliveryCharges: number;
        discount: number;
        review: boolean;
        rating: number | null;
        codCharges: number | null;
        couponDiscount: number | null;
        deliveryMode: string;
        expectedDeliveryDate: string | null;
        trackingId: string | null;
        totalMrp: number;
        actualDeliveryCharges: number;
        plateformFee: number;
        displayImages: string[] | null;
        bgColor: string;
        color: string;
        deliveryDate: string;
    };
    items: ApiOrderItem[];
    isReturnApplicable: boolean;
    isCancelApplicable: boolean;
    trackUrl: string;
    paymentDetails: ApiPaymentDetail[];
}

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
}

interface OrderSummary {
    id: string;
    orderId: string;
    status: string;
    savedAmount: number;
    deliveryDate: string;
    customerName: string;
    address: string;
    phone: string;
    paymentMethod: string;
    totalItems: number;
    itemTotal: number;
    deliveryCharges: number;
    discount: number;
    amountPayable: number;
    items: OrderItem[];
    createdAt: string;
    paymentDetails: ApiPaymentDetail[];
    isReturnApplicable: boolean;
    isCancelApplicable: boolean;
    trackUrl: string;
}

interface OrderDetailsProps {
    orderId: string;
    onBack: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ orderId, onBack }) => {
    const router = useRouter(); // navigation instance

    const [orderData, setOrderData] = useState<OrderSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [downloading, setDownloading] = useState(false);
    const [currentView, setCurrentView] = useState('orderDetails'); // Add this state for view management
    const [showDownloadModal, setShowDownloadModal] = useState(false); // Add this state for download modal
    const [downloadedFileName, setDownloadedFileName] = useState(''); // Store downloaded file name

    /* -------------------------- Fetch order summary ------------------------ */
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getOrderSummary(orderId);
                setOrderData(data);
            } catch (err: any) {
                setError(err?.message || 'Failed to load order details');
            } finally {
                setLoading(false);
            }
        };
        if (orderId) fetchData();
    }, [orderId]);

    /* ----------------------------- Helpers --------------------------------- */
    const goToProduct = (id: string | number) => {
        router.push(`/products/${id}`);
    };

    const handleInvoiceDownload = async () => {
        if (downloading) return;
        try {
            setDownloading(true);
            const blob = await downloadInvoice(orderId);
            const url = window.URL.createObjectURL(blob);
            const fileName = `invoice-${orderId}.pdf`;
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

            // Show success modal
            setDownloadedFileName(fileName);
            setShowDownloadModal(true);
        } catch (err) {
            alert('Unable to download invoice. Please try again later.');
        } finally {
            setDownloading(false);
        }
    };

    const handleCloseDownloadModal = () => {
        setShowDownloadModal(false);
    };

    const handleOpenDownloadedFile = () => {
        // This will trigger another download since we can't directly open the file
        // You could store the blob URL temporarily if needed
        handleInvoiceDownload();
        setShowDownloadModal(false);
    };

    const handleCustomerCare = () => {
        setCurrentView('helpSupport');
    };

    const handleBackToOrder = () => {
        setCurrentView('orderDetails');
    };

    const getStatusConfig = (status: string) => {
        const s = status.toLowerCase();
        switch (s) {
            case 'cancelled':
                return {
                    statusClass: 'status-cancelled',
                    bannerText: 'YOUR ORDER HAS BEEN CANCELLED!!!',
                    bannerClass: 'banner-cancelled',
                    showSavings: false,
                    buttonText: 'ORDER CANCELLED',
                };
            case 'awaiting':
            case 'pending':
                return {
                    statusClass: 'status-awaiting',
                    bannerText: `You saved Rs.${orderData?.savedAmount.toFixed(2) || '0.00'} on this order.`,
                    bannerClass: 'banner-savings',
                    showSavings: true,
                    buttonText: 'Awaiting',
                };
            case 'delivered':
                return {
                    statusClass: 'status-delivered',
                    bannerText: `You saved Rs.${orderData?.savedAmount.toFixed(2) || '0.00'} on this order.`,
                    bannerClass: 'banner-savings',
                    showSavings: true,
                    buttonText: 'Delivered',
                };
            default:
                return {
                    statusClass: 'status-default',
                    bannerText: 'Order placed successfully!',
                    bannerClass: 'banner-default',
                    showSavings: false,
                    buttonText: status,
                };
        }
    };

    /* ----------------------- Help Support View ---------------------------- */
    if (currentView === 'helpSupport') {
        return (
            <div className="order-details-container">
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={handleBackToOrder}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">Customer Support</h1>
                </div>
                <HelpSupport />
            </div>
        );
    }

    /* ------------------------------ States --------------------------------- */
    if (loading) {
        return (
            <div className="order-details-container">
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={onBack}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">Order details</h1>
                </div>
                <div className="main-content">
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <div className="loading-spinner" />
                        Loading order details…
                    </div>
                </div>
            </div>
        );
    }

    if (error || !orderData) {
        return (
            <div className="order-details-container">
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={onBack}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">Order details</h1>
                </div>
                <div className="main-content">
                    <div style={{ padding: 40, textAlign: 'center', color: 'red' }}>
                        {error || 'Failed to load order details'}
                    </div>
                </div>
            </div>
        );
    }

    /* -------------------------- Cancelled layout --------------------------- */
    if (orderData.status.toLowerCase() === 'cancelled') {
        return (
            <div className="order-cancelled-container">
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={onBack}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">Order details</h1>
                </div>

                <main className="cancelled-main-content">
                    <img
                        src="/example.png"
                        alt="Cancelled"
                        className="cancelled-illustration"
                    />
                    <h2 className="cancellation-message">YOUR ORDER HAS BEEN CANCELLED!!!</h2>
                    <div className="cancelled-banner">ORDER CANCELLED</div>

                    <div
                        className={`cancelled-products-grid ${orderData.items.length === 1 ? 'single-product' : ''
                            }`}
                    >
                        {orderData.items.map((item) => (
                            <div
                                key={item.id}
                                className="cancelled-product-image"
                                onClick={() => goToProduct(item.id)}
                            >
                                <img
                                    src={
                                        item.image ||
                                        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=200&h=200&fit=crop'
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <div className="cancelled-order-details">
                        <div className="cancelled-order-number">{orderData.orderId}</div>
                        <div className="cancelled-total-amount">
                            Total amount&nbsp;-&nbsp;Rs.&nbsp;
                            {orderData.amountPayable.toFixed(2)}
                        </div>
                    </div>

                    <button className="continue-shopping-btn" onClick={onBack}>
                        Continue Shopping
                    </button>
                </main>
            </div>
        );
    }

    /* --------------------------- Standard layout --------------------------- */
    const statusCfg = getStatusConfig(orderData.status);

    return (
        <div className="order-details-container">
            {/* ── Sticky header ─────────────────────────────────────────────── */}
            <div className="order-detail-sticky-header">
                <button className="order-detail-back-button" onClick={onBack}>
                    <ArrowLeft size={20} />
                </button>
                <h1 className="order-detail-header-title">Order details</h1>
            </div>

            {/* ── Main content ──────────────────────────────────────────────── */}
            <main className="main-content">
                {/* Banner */}
                <div className={`savings-banner ${statusCfg.bannerClass}`}>
                    {statusCfg.showSavings && <span className="savings-icon">🎉</span>}
                    <span>{statusCfg.bannerText}</span>
                    {statusCfg.showSavings && <span className="savings-icon">🎉</span>}
                </div>

                {/* Order card: thumbnails + basic info */}
                <div className="order-card">
                    <div className="status-header">
                        <span className={`status-badge ${statusCfg.statusClass}`}>
                            {statusCfg.buttonText}
                        </span>
                    </div>

                    <div className="product-images">
                        {orderData.items.slice(0, 4).map((item) => (
                            <div
                                key={item.id}
                                className="product-image-container"
                                onClick={() => goToProduct(item.id)}
                            >
                                <img
                                    src={
                                        item.image ||
                                        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=200&h=200&fit=crop'
                                    }
                                    alt={item.name}
                                    className="product-img"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="order-info">
                        <div className="order-number">
                            <span>{orderData.orderId}</span>
                            <span className="copy-icon" role="img" aria-label="copy">
                                📋
                            </span>
                        </div>
                        <button className="ordered-items-btn">
                            {orderData.totalItems} {orderData.totalItems === 1 ? 'Item' : 'Items'}
                        </button>
                    </div>
                </div>

                {/* Order status */}
                <div className="status-section">
                    <div className="section-header">Order Status</div>
                    <div className="status-content">
                        <div className="status-label">
                            {orderData.status === 'Delivered'
                                ? 'Delivered On'
                                : orderData.status === 'Cancelled'
                                    ? 'Cancelled'
                                    : orderData.status === 'Awaiting'
                                        ? 'Will be updated soon'
                                        : 'Status'}
                        </div>
                        <div className="status-value">{orderData.deliveryDate}</div>
                    </div>
                </div>

                {/* Delivery address */}
                <div className="delivery-section">
                    <div className="section-header">Delivery Address</div>
                    <div className="address-content">
                        <div className="customer-info">
                            <UserIcon size={16} className="info-icon" />
                            <span>{orderData.customerName}</span>
                        </div>
                        <div className="address-info">
                            <MapPin size={16} className="info-icon" />
                            <span>{orderData.address}</span>
                        </div>
                        <div className="phone-info">
                            <Phone size={16} className="info-icon" />
                            <span>{orderData.phone}</span>
                        </div>
                    </div>
                </div>

                {/* Items list */}
                <div className="items-section">
                    <div className="section-header">Order Items</div>
                    <div className="items-content">
                        {orderData.items.map((item) => (
                            <div
                                key={item.id}
                                className="item-row"
                                onClick={() => goToProduct(item.id)}
                            >
                                <div className="item-image">
                                    <img
                                        src={
                                            item.image ||
                                            'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&h=100&fit=crop'
                                        }
                                        alt={item.name}
                                        className="item-img"
                                    />
                                </div>
                                <div className="item-details-order">
                                    <h4 className="item-name">{item.name}</h4>
                                    <div className="item-meta">
                                        <span className="item-quantity">Qty: {item.quantity}</span>
                                        <span className="item-price">₹{item.price.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Summary */}
                <div className="summary-section">
                    <div className="section-header">Order Summary</div>
                    <div className="summary-content">
                        <div className="summary-row">
                            <span>Order No:</span>
                            <span>{orderData.orderId}</span>
                        </div>
                        <div className="summary-row">
                            <span>Payment method</span>
                            <span>{orderData.paymentMethod.toUpperCase()}</span>
                        </div>
                        <div className="summary-row">
                            <span>Order Items</span>
                            <span>{orderData.totalItems} items</span>
                        </div>

                        {orderData.paymentDetails.map((p, i) => (
                            <div key={i} className="summary-row">
                                <span>{p.name}</span>
                                <span>
                                    {p.discountedValue ? `₹${p.discountedValue}` : `₹${p.value.toFixed(2)}`}
                                </span>
                            </div>
                        ))}

                        <div className="summary-row">
                            <span>Discount</span>
                            <span>₹{orderData.discount.toFixed(2)}</span>
                        </div>
                        <div className="summary-row total-row">
                            <span>Amount Payable</span>
                            <span>₹{orderData.amountPayable.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Action buttons */}
                <div className="action-buttons">
                    <button
                        className="action-btn download-btn"
                        onClick={handleInvoiceDownload}
                        disabled={downloading}
                    >
                        <Download size={20} />
                        <span>{downloading ? 'Downloading…' : 'Download Invoice'}</span>
                    </button>

                    {orderData.trackUrl && (
                        <a
                            href={orderData.trackUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="action-btn track-btn"
                        >
                            <span role="img" aria-label="package">
                                📦
                            </span>
                            <span>Track your Order</span>
                        </a>
                    )}

                    <button className="action-btn care-btn" onClick={handleCustomerCare}>
                        <span role="img" aria-label="headset">
                            🎧
                        </span>
                        <span>Customer Care</span>
                    </button>

                    {orderData.isReturnApplicable && (
                        <button className="action-btn return-btn">Return Order</button>
                    )}

                    {orderData.isCancelApplicable && (
                        <button className="action-btn cancel-btn">Cancel Order</button>
                    )}
                </div>
            </main>

            {/* Download Success Modal */}
            {showDownloadModal && (
                <div className="download-modal-overlay" onClick={handleCloseDownloadModal}>
                    <div className="download-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="download-modal-header">
                            <button
                                className="download-modal-close"
                                onClick={handleCloseDownloadModal}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="download-modal-content">
                            <div className="download-success-icon">
                                <FileText size={48} className="file-icon" />
                                <div className="success-checkmark">✓</div>
                            </div>

                            <h2 className="download-modal-title">Invoice Downloaded!</h2>
                            <p className="download-modal-message">
                                Your invoice <strong>{downloadedFileName}</strong> has been downloaded successfully.
                            </p>
                        </div>

                        <div className="download-modal-actions">
                            {/* <button
                                className="download-modal-btn download-modal-open"
                                onClick={handleOpenDownloadedFile}
                            >
                                Open File
                            </button> */}
                            <button
                                className="download-modal-btn download-modal-close-btn"
                                onClick={handleCloseDownloadModal}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderDetails;
