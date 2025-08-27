//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useState, useRef } from 'react';
import { X, Info, Minus, Plus, MapPin, Edit, Trash } from 'lucide-react';
import {
    getCart,
    removeProductFromCart,
    updateProductInCart,
    createOrder,
    verifyPayment,
    CreateOrderResponse,
    CreateOrderPayload,
    confirmPayment
} from '@/app/services/api';
import { useCart } from '@/app/context/CartContext';
import { useRouter } from 'next/navigation';
import MyAddress from '../MyAddress';
import LoginModal from './LoginModal';
import Snackbar from './Snackbar'; // Import the Snackbar component
import { useAuth } from '@/app/context/AuthContext';

interface CartItem {
    id: number;
    productId: number;
    name: string;
    category: string;
    price: number;
    originalPrice: number;
    quantity: number;
    image: string;
    size?: string;
    minLimit: number;
    maxLimit: number;
}

interface Address {
    id: number;
    fullName: string;
    phoneNumber: string;
    email: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    pin: string;
    landmark?: string | null;
}

interface PaymentDetail {
    name: string;
    info: string | null;
    value: number;
    discountedValue: string | null;
    color: string | null;
}

interface CartSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    cartItems: CartItem[];
    onUpdateQuantity: (itemId: number, newQuantity: number) => void;
    onRemoveItem: (itemId: number) => void;
    freeDeliveryThreshold?: number;
    deliveryCharge?: number;
}

interface SnackbarState {
    isVisible: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
}

// Extend Window interface to include Razorpay
declare global {
    interface Window {
        Razorpay: any;
    }
}

const CartSidebar: React.FC<CartSidebarProps> = ({
    isOpen,
    onClose,
    freeDeliveryThreshold = 99,
    deliveryCharge = 19
}) => {
    const router = useRouter();
    const { isLoggedIn, setIsLoggedIn, userInfo, setUserInfo } = useAuth();
    const { updateQuantity, removeFromCart } = useCart();
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [userAddress, setUserAddress] = useState<Address | null>(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [cartTotals, setCartTotals] = useState({
        totalMRP: 0,
        itemTotal: 0,
        totalSaving: 0,
        deliveryCharges: 0,
        deliveryDiscount: 0,
        totalAmount: 0,
        paymentDetails: [] as PaymentDetail[]
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [showAddressManagement, setShowAddressManagement] = useState(false);

    // Snackbar state
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        isVisible: false,
        message: '',
        type: 'info'
    });

    // Show snackbar functi
    // Persist login state (optional)
    useEffect(() => {
        if (isLoggedIn && userInfo) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userInfo', JSON.stringify(userInfo));
        } else {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userInfo');
        }
    }, [isLoggedIn, userInfo]);

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const res = await getCart();

                const parsedItems: CartItem[] = res.cartItems.map((item: any) => ({
                    id: item.id,
                    productId: item.productId,
                    name: item.name,
                    category: item.category,
                    price: item.discountedPrice,
                    originalPrice: item.unitPrice,
                    quantity: item.quantity,
                    image: `https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${item.displayUrl}`,
                    size: item.shortDescription,
                    minLimit: item.minLimit || 0,
                    maxLimit: item.maxLimit,
                }));

                setCartItems(parsedItems);
                setUserAddress(res.address || null);
                setCartTotals({
                    totalMRP: res.totalMRP || 0,
                    itemTotal: res.itemTotal || 0,
                    totalSaving: res.totalSaving || 0,
                    deliveryCharges: res.deliveryCharges || 0,
                    deliveryDiscount: res.deliveryDiscount || 0,
                    totalAmount: res.totalAmount || 0,
                    paymentDetails: res.paymentDetails || []
                });
            } catch (err) {
                console.error('Error fetching cart:', err);
                // showSnackbar('Failed to load cart items', 'error');
            }
        };

        if (isOpen) fetchCart();
    }, [isOpen]);

    // Load Razorpay script
    useEffect(() => {
        const loadRazorpayScript = () => {
            return new Promise((resolve, reject) => {
                const existingScript = document.getElementById('razorpay-checkout-js');
                if (existingScript) {
                    resolve(true);
                    return;
                }

                const script = document.createElement('script');
                script.id = 'razorpay-checkout-js';
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.async = true;

                script.onload = () => {
                    console.log('Razorpay script loaded successfully');
                    resolve(true);
                };

                script.onerror = () => {
                    console.error('Failed to load Razorpay script');
                    reject(new Error('Failed to load Razorpay script'));
                };

                document.body.appendChild(script);
            });
        };

        loadRazorpayScript().catch(console.error);

        return () => {
            const script = document.getElementById('razorpay-checkout-js');
            if (script) {
                document.body.removeChild(script);
            }
        };
    }, []);



    // Calculate remaining for free delivery
    const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartTotals.itemTotal);

    // Razorpay payment handler using API service
    const handlePayment = async () => {
        if (!userAddress) {
            showSnackbar('Please add a delivery address before proceeding to checkout', 'warning');
            return;
        }

        setIsProcessing(true);

        try {
            // Create order using the API service
            const orderPayload: CreateOrderPayload = {
                addressId: userAddress.id,
                tip: 0,
                paymentMode: "online"
            };

            const orderData: CreateOrderResponse = await createOrder(orderPayload);

            // Validate order data before proceeding
            if (!orderData.orderId || !orderData.amount) {
                throw new Error('Invalid order data received from server');
            }

            const options = {
                key: 'rzp_test_6G2kOVuyL6gswX', // Your Razorpay key
                amount: orderData.amount, // Amount in paise (already converted from API)
                currency: 'INR',
                name: orderData.name || 'Your Notebook',
                description: orderData.description || 'Order Payment',
                order_id: orderData.orderId,
                image: orderData.logo || undefined,
                prefill: {
                    name: orderData.customerName || userAddress.fullName,
                    email: orderData.email || userAddress.email,
                    contact: orderData.phoneNumber || userAddress.phoneNumber,
                },
                theme: {
                    color: '#3399cc'
                },
                handler: function (response: any) {
                    // Payment successful
                    console.log('Payment successful:', response);
                    // Verify payment on your backend
                    handlePaymentVerification(response);
                },
                modal: {
                    ondismiss: function () {
                        setIsProcessing(false);
                        showSnackbar('Payment cancelled', 'info');
                        console.log('Payment dismissed');
                    }
                },
                // Additional options for better error handling
                retry: {
                    enabled: true,
                    max_count: 3
                },
                timeout: 300, // 5 minutes timeout
                remember_customer: false
            };

            // Add validation before creating Razorpay instance
            if (!window.Razorpay) {
                throw new Error('Razorpay SDK not loaded');
            }

            const rzp = new window.Razorpay(options);

            // Handle Razorpay errors
            rzp.on('payment.failed', function (response: any) {
                console.error('Payment failed:', response.error);
                showSnackbar(`Payment failed: ${response.error.description || 'Unknown error'}`, 'error');
                setIsProcessing(false);
            });

            rzp.open();
        } catch (error: any) {
            console.error('Payment initiation failed:', error);
            showSnackbar(`Failed to initiate payment: ${error.message || 'Please try again.'}`, 'error');
            setIsProcessing(false);
        }
    };

    // Verify payment using API service
    const handlePaymentVerification = async (paymentResponse: any) => {
        try {
            const paymentData = {
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
            };

            const verificationResult = await confirmPayment(paymentResponse.razorpay_order_id);

            if (verificationResult.success) {
                // Payment verified successfully
                showSnackbar('Payment successful! Your order has been placed.', 'success');

                // Close cart and redirect to home page after a short delay
                setTimeout(() => {
                    onClose();
                    router.push('/'); // Redirect to home page
                }, 2000); // 2 second delay to show the success message
            } else {
                showSnackbar('Payment verification failed. Please contact support.', 'error');
            }
        } catch (error) {
            console.error('Payment verification failed:', error);
            showSnackbar('Payment verification failed. Please contact support.', 'error');
        } finally {
            setIsProcessing(false);
        }
    };




    // Handle closing the cart sidebar

    return (
        <>
            {isOpen && <div className="cart-overlay" onClick={handleClose} />}
            <div className={`cart-sidebar ${isOpen ? 'cart-sidebar-open' : ''}`}>
                <div className="cart-header">
                    <h2 className="cart-title">My Cart ({cartItems.length})</h2>
                    <button className="cart-close-btn" onClick={handleClose} aria-label="Close cart">
                        <X size={24} />
                    </button>
                </div>

                <div className="cart-content">
                    {cartItems.length === 0 ? (
                        <div className="cart-empty">
                            <div className="cart-empty-icon">🛒</div>
                            <h3 className="cart-empty-title">Your cart is empty</h3>
                            <p className="cart-empty-text">Add items to get started</p>
                        </div>
                    ) : (
                        <>
                            {/* ADDRESS BLOCK */}
                            <div className="cart-address-section">
                                <div className="cart-address-header">
                                    <div className="cart-address-icon">
                                        <MapPin size={20} />
                                    </div>

                                    <div className="cart-address-content">
                                        {userAddress ? (
                                            <>
                                                <div className="cart-address-info">
                                                    <span className="cart-address-line">
                                                        {userAddress.fullName} <br />
                                                        {userAddress.addressLine1} {userAddress.addressLine2} {userAddress.city}, {userAddress.state} Pin-{userAddress.pin} <br />
                                                        {userAddress.phoneNumber}
                                                    </span>
                                                </div>
                                                <div>
                                                    <button className="cart-change-address-btn" onClick={handleOpenAddressManagement}>
                                                        <Edit size={14} /> Change
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="cart-address-info">
                                                    <span className="cart-address-line">No address found</span>
                                                </div>
                                                <div>
                                                    <button className="cart-change-address-btn" onClick={handleOpenAddressManagement}>
                                                        + Add Address
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* SAVINGS BANNER */}
                            {cartTotals.totalSaving > 0 && (
                                <div className="cart-savings-banner">
                                    <span className="cart-savings-text">Your total savings</span>
                                    <span className="cart-savings-amount">₹{cartTotals.totalSaving.toFixed(2)}</span>
                                </div>
                            )}

                            {/* DELIVERY BANNER */}
                            {cartTotals.deliveryCharges > 0 && remainingForFreeDelivery > 0 && (
                                <div className="cart-delivery-progress">
                                    <div className="cart-progress-text">
                                        Add ₹{remainingForFreeDelivery.toFixed(2)} more for free delivery
                                    </div>
                                    <div className="cart-progress-bar">
                                        <div
                                            className="cart-progress-fill"
                                            style={{
                                                width: `${Math.min((cartTotals.itemTotal / freeDeliveryThreshold) * 100, 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* CART ITEMS */}
                            <div className="cart-items">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="cart-item">
                                        <div className="cart-item-image">
                                            <img src={item.image} alt={item.name} />
                                        </div>
                                        <div className="cart-item-details">
                                            <div className="cart-item-name">{item.name}</div>
                                            <div className="cart-item-price">
                                                <span className="cart-item-current-price">₹{item.price.toFixed(2)}</span>
                                                {item.originalPrice > item.price && (
                                                    <span className="cart-item-original-price">₹{item.originalPrice.toFixed(2)}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="cart-item-actions">
                                            <div className="cart-item-quantity">
                                                <button
                                                    className="cart-quantity-btn"
                                                    onClick={() => handleQuantityChange(item.id, -1)}
                                                    disabled={item.quantity === 0}
                                                >
                                                    <Minus size={16} />
                                                </button>
                                                <span className="cart-quantity-text">{item.quantity}</span>
                                                <button
                                                    className="cart-quantity-btn"
                                                    onClick={() => handleQuantityChange(item.id, 1)}
                                                    disabled={item.quantity >= item.maxLimit}
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                            <button
                                                className="cart-remove-btn"
                                                onClick={() => handleRemoveItem(item.id)}
                                                title="Remove item"
                                            >
                                                <Trash size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* BILL SECTION */}
                            <div className="cart-bill-section">
                                <h3 className="cart-bill-title">Bill details</h3>

                                {/* Dynamic Payment Details from API */}
                                {cartTotals.paymentDetails.map((detail, index) => (
                                    <div key={index} className="cart-bill-row">
                                        <div className="cart-bill-label">
                                            <span>{detail.name}</span>
                                            {detail.info && <Info size={14} className="cart-info-icon" />}
                                        </div>
                                        <div className="cart-bill-amount">
                                            {detail.name.toLowerCase().includes('delivery') && detail.value > 0 && detail.discountedValue === 'FREE' ? (
                                                <>
                                                    <span className="cart-bill-original">₹{detail.value}</span>
                                                    <span className="cart-bill-free">{detail.discountedValue}</span>
                                                </>
                                            ) : detail.discountedValue === 'FREE' ? (
                                                <span className="cart-bill-free">FREE</span>
                                            ) : detail.discountedValue ? (
                                                <>
                                                    <span className="cart-bill-original">₹{detail.value}</span>
                                                    <span className="cart-bill-current">₹{detail.discountedValue}</span>
                                                </>
                                            ) : (
                                                <span className="cart-bill-current">₹{detail.value}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {/* Grand Total */}
                                <div className="cart-bill-total">
                                    <span className="cart-total-label">Grand total</span>
                                    <span className="cart-total-amount">₹{cartTotals.totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {cartItems.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-footer-total">
                            <div className="cart-footer-amount">₹{cartTotals.totalAmount.toFixed(2)}</div>
                            <div className="cart-footer-label">TOTAL</div>
                        </div>
                        {getFooterButton()}
                    </div>
                )}
            </div>

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                onLoginSuccess={handleLoginSuccess}
            />

            {/* Snackbar Component */}
            <Snackbar
                message={snackbar.message}
                type={snackbar.type}
                isVisible={snackbar.isVisible}
                onClose={hideSnackbar}
                position="top-right"
                duration={4000}
            />
        </>
    );
};

export default CartSidebar;