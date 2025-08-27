//@ts-ignore
//@ts-nocheck
'use client';
import { useAuth } from '@/app/context/AuthContext';
import { useCart } from '@/app/context/CartContext';
import { applyCoupon } from '@/app/services/api';
import {
    confirmPayment,
    createOrder,
    CreateOrderPayload,
    CreateOrderResponse,
    getCart,
    handlePaymentFailure,
    removeProductFromCart,
    updateProductInCart
} from '@/app/services/api';
import { Edit, Info, MapPin, Minus, Plus, Trash, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import AddressFormModal from '../AddressFormModal';
import AddressSelectionModal from '../AddressSelector';
import LoginModal from './LoginModal';
import Snackbar from './Snackbar';
import CouponSection from '../CouponSection';
import PaymentResult from '../PaymentResult';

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
    isDefault?: boolean;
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

    // Use cart items from context instead of local state
    const { cartItems, updateQuantity, removeFromCart, refreshCartFromAPI } = useCart();

    // Remove local cartItems state - use context instead
    // const [cartItems, setCartItems] = useState<CartItem[]>([]);

    const [userAddress, setUserAddress] = useState<Address | null>(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showAddressSelection, setShowAddressSelection] = useState(false);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
    const [showPaymentResult, setShowPaymentResult] = useState(false);
    const [paymentResultData, setPaymentResultData] = useState<{
        status: 'success' | 'failed';
        orderDetails?: any;
    }>({ status: 'success' });

    const handleApplyCoupon = async (couponCode: string) => {
        try {
            const result = await applyCoupon(couponCode);

            if (result.success && result.coupon) {
                setAppliedCoupon(result.coupon);
                // Refresh cart data to get updated totals
                await refreshCartData();
                return { success: true, message: result.message, coupon: result.coupon };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error: any) {
            console.error('Error coupon:', error.ErrorCode);
            return { success: false, message: error.Message };
        }
    };

    const handleRemoveCoupon = async () => {
        try {
            setAppliedCoupon(null);
            // Refresh cart data to get updated totals
            await refreshCartData();
        } catch (error) {
            console.error('Error removing coupon:', error);
            throw error;
        }
    };

    const [cartTotals, setCartTotals] = useState({
        totalMRP: 0,
        itemTotal: 0,
        totalSaving: 0,
        deliveryCharges: 0,
        deliveryDiscount: 0,
        totalAmount: 0,
        paymentDetails: [] as PaymentDetail[]
    });

    // Snackbar state
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        isVisible: false,
        message: '',
        type: 'info'
    });

    // Show snackbar function
    const showSnackbar = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        setSnackbar({
            isVisible: true,
            message,
            type
        });
    };

    // Hide snackbar function
    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, isVisible: false }));
    };

    // Body scroll lock/unlock functions
    const scrollYRef = useRef(0);



    // const lockBodyScroll = () => {
    //     scrollYRef.current = window.scrollY;
    //     document.body.style.overflow = 'hidden';
    //     document.body.style.position = 'fixed';
    //     document.body.style.top = `-${scrollYRef.current}px`;
    //     document.body.style.width = '100%';
    // };

    // const unlockBodyScroll = () => {
    //     document.body.style.overflow = '';
    //     document.body.style.position = '';
    //     document.body.style.top = '';
    //     document.body.style.width = '';

    //     // Restore scroll on *next* frame so styles have reset
    //     requestAnimationFrame(() => {
    //         window.scrollTo(0, scrollYRef.current);
    //     });
    // };


    // // Body scroll lock effect
    // useEffect(() => {
    //     if (isOpen) {
    //         lockBodyScroll();
    //     } else {
    //         unlockBodyScroll();
    //     }

    //     return () => {
    //         unlockBodyScroll();
    //     };
    // }, [isOpen]);


    useEffect(() => {
        if (isOpen) {
            document.documentElement.style.overflowY = 'hidden'; // lock HTML
            document.body.style.overflowY = 'hidden';            // lock BODY
        } else {
            document.documentElement.style.overflowY = '';
            document.body.style.overflowY = '';
        }

        return () => {
            document.documentElement.style.overflowY = '';
            document.body.style.overflowY = '';
        };
    }, [isOpen]);



    // Check login state from localStorage
    useEffect(() => {
        const savedLoginState = localStorage.getItem('isLoggedIn');
        const savedUserInfo = localStorage.getItem('userInfo');

        if (savedLoginState === 'true' && savedUserInfo) {
            setIsLoggedIn(true);
            setUserInfo(JSON.parse(savedUserInfo));
        }
    }, [setIsLoggedIn, setUserInfo]);

    // Persist login state
    useEffect(() => {
        if (isLoggedIn && userInfo) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userInfo', JSON.stringify(userInfo));
        } else {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userInfo');
        }
    }, [isLoggedIn, userInfo]);

    // Updated function to refresh cart data and sync with context
    const refreshCartData = async () => {
        try {
            const res = await getCart();

            // Refresh context cart items using the context method
            if (refreshCartFromAPI) {
                await refreshCartFromAPI();
            }

            // Update local state for address and totals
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
            console.error('Error refreshing cart:', err);
            throw err;
        }
    };

    // Fetch cart data when sidebar opens
    useEffect(() => {
        const fetchCart = async () => {
            try {
                await refreshCartData();
            } catch (err) {
                console.error('Error fetching cart:', err);
                // showSnackbar('Failed to load cart items', 'error');
            }
        };

        if (isOpen) {
            fetchCart();
        }
    }, [isOpen]);

    // Load Razorpay script
    useEffect(() => {
        const loadRazorpayScript = () => {
            return new Promise((resolve, reject) => {
                if (window.Razorpay) {
                    resolve(true);
                    return;
                }

                const existingScript = document.getElementById('razorpay-checkout-js');
                if (existingScript) {
                    existingScript.onload = () => resolve(true);
                    existingScript.onerror = () => reject(new Error('Failed to load Razorpay script'));
                    return;
                }

                const script = document.createElement('script');
                script.id = 'razorpay-checkout-js';
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.async = true;

                script.onload = () => {
                    setTimeout(() => {
                        if (window.Razorpay) {
                            resolve(true);
                        } else {
                            reject(new Error('Razorpay not available after script load'));
                        }
                    }, 100);
                };

                script.onerror = () => {
                    reject(new Error('Failed to load Razorpay script'));
                };

                document.body.appendChild(script);
            });
        };

        loadRazorpayScript().catch((error) => {
            console.error('Razorpay script loading error:', error);
            showSnackbar('Failed to load payment gateway. Please refresh and try again.', 'error');
        });
    }, []);

    // Updated quantity change handler
    const handleQuantityChange = async (itemId: number, change: number) => {
        const item = cartItems.find((item) => item.id === itemId);
        if (!item) return;

        const newQuantity = item.quantity + change;

        if (newQuantity <= 0) {
            return handleRemoveItem(itemId);
        }

        if (newQuantity <= item.maxLimit) {
            try {
                // Update quantity in backend
                await updateProductInCart(item.productId, newQuantity);

                // Update context
                updateQuantity(item.productId, newQuantity);

                // Refresh cart data to get updated totals
                await refreshCartData();

            } catch (err) {
                console.error('Failed to update quantity:', err);
                showSnackbar('Failed to update quantity', 'error');
            }
        }
    };

    // Updated remove item handler
    const handleRemoveItem = async (itemId: number) => {
        const item = cartItems.find((item) => item.id === itemId);
        if (!item) return;

        try {
            // Remove item from backend
            await removeProductFromCart(item.productId);

            // Update context
            removeFromCart(item.productId);

            // Refresh cart data
            await refreshCartData();

            showSnackbar('Item removed from cart', 'success');
        } catch (err) {
            console.error('Failed to remove item:', err);
            showSnackbar('Failed to remove item', 'error');
        }
    };

    const handleDirectAddAddress = () => {
        if (!isLoggedIn) {
            setShowLoginModal(true);
        } else {
            setShowAddressForm(true);
        }
    };

    // Updated address select handler
    const handleAddressSelect = async (selectedAddress: Address) => {
        try {
            setUserAddress(selectedAddress);
            showSnackbar('Address updated successfully', 'success');

            await refreshCartData();
            setShowAddressSelection(false);
        } catch (error) {
            console.error('Failed to refresh cart after address selection:', error);
            setUserAddress(selectedAddress);
            setShowAddressSelection(false);
            showSnackbar('Address updated, but failed to refresh cart totals', 'warning');
        }
    };

    const handleAddNewAddressFromModal = () => {
        setShowAddressSelection(false);
        setShowAddressForm(true);
    };

    const handleAddressFormClose = () => {
        setShowAddressForm(false);
    };

    const handleContinueShopping = () => {
        setShowPaymentResult(false);
    };

    const handleViewOrderDetails = () => {
        setShowPaymentResult(false);
        router.push('/orders');
    };

    // Updated address form save handler
    const handleAddressFormSave = async () => {
        setShowAddressForm(false);

        try {
            await refreshCartData();
            showSnackbar('Address added successfully!', 'success');
        } catch (error) {
            console.error('Error refreshing cart:', error);
            showSnackbar('Address added, but failed to refresh cart', 'warning');
        }
    };

    const handleLoginForCheckout = () => {
        setShowLoginModal(true);
    };
    const handleLoginSuccess = (userData?: any) => {
        setIsLoggedIn(true);
        setShowLoginModal(false);
        setUserInfo(userData || { phone: 'User logged in' });
        showSnackbar('Login successful!', 'success');

        // Store flag to reopen sidebar after reload
        localStorage.setItem('reopenCartSidebar', 'true');

        setTimeout(() => {
            window.location.reload();
        }, 2000);
    };

    // const handlePayment = async () => {
    //     setPaymentResultData({
    //         status: 'success',
    //         orderDetails: {
    //             orderId: 'order_ABC123XYZ',
    //             amount: 999.99,
    //             paymentId: 'pay_987XYZ654ABC',
    //             items: [
    //                 {
    //                     name: 'Wireless Headphones',
    //                     quantity: 1,
    //                     price: 499.99,
    //                 },
    //                 {
    //                     name: 'Smartphone Case',
    //                     quantity: 2,
    //                     price: 250.00,
    //                 },
    //             ],
    //             address: {
    //                 name: 'John Doe',
    //                 phone: '9876543210',
    //                 email: 'john.doe@example.com',
    //                 street: '123 Main Street',
    //                 city: 'Mumbai',
    //                 state: 'Maharashtra',
    //                 pincode: '400001',
    //                 country: 'India',
    //             },
    //         },
    //     });

    //     setShowPaymentResult(true);

    // }

    const handlePayment = async () => {
        if (!userAddress) {
            showSnackbar('Please add a delivery address before proceeding to checkout', 'warning');
            return;
        }

        setIsProcessing(true);

        try {
            if (!window.Razorpay) {
                throw new Error('Payment gateway not loaded. Please refresh and try again.');
            }

            const orderPayload: CreateOrderPayload = {
                addressId: userAddress.id,
                tip: 0,
                paymentMode: "online"
            };

            const orderData: CreateOrderResponse = await createOrder(orderPayload);

            if (!orderData.orderId || !orderData.amount) {
                throw new Error('Invalid order data received from server');
            }

            const options = {
                key: 'rzp_live_a0S8TxFwbjryWT',
                amount: orderData.amount,
                currency: 'INR',
                name: orderData.name || 'Your Notebook',
                description: orderData.description || 'Order Payment',
                order_id: orderData.orderId,
                image: orderData.logo || undefined,
                prefill: {
                    contact: orderData.phoneNumber || userAddress.phoneNumber,
                    email: orderData.email || ''
                },
                theme: {
                    color: '#3399cc'
                },
                remember_customer: false,
                method: {
                    netbanking: true,
                    card: true,
                    upi: true,
                    wallet: true,
                    emi: false
                },
                config: {
                    display: {
                        blocks: {
                            banks: {
                                name: 'Pay via Net Banking',
                                instruments: [{ method: 'netbanking' }]
                            },
                            other: {
                                name: 'Other Payment Modes',
                                instruments: [{ method: 'card' }, { method: 'upi' }]
                            }
                        },
                        sequence: ['block.banks', 'block.other'],
                        preferences: {
                            show_default_blocks: true
                        }
                    }
                },
                handler: function (paymentResponse: any) {
                    handlePaymentVerification(paymentResponse);
                },
                modal: {
                    ondismiss: async function () {
                        const failureData = {
                            code: 'PAYMENT_CANCELLED',
                            description: 'User closed Razorpay payment modal',
                            source: 'RAZORPAY',
                            step: 'PAYMENT',
                            reason: 'User cancelled payment',
                            orderId: orderData.orderId,
                            paymentId: null
                        };

                        try {
                            await handlePaymentFailure(failureData);
                        } catch (error) {
                            console.error('Failed to handle payment failure:', error);
                        }

                        setIsProcessing(false);
                        showSnackbar('Payment cancelled', 'info');
                    }
                },
                retry: {
                    enabled: true,
                    max_count: 3
                },
                timeout: 300
            };

            const rzp = new window.Razorpay(options);

            rzp.on('payment.failed', async function (response: any) {
                const failureData = {
                    code: response.error.code || 'PAYMENT_FAILED',
                    description: response.error.description || 'Payment failed',
                    source: response.error.source || 'RAZORPAY',
                    step: response.error.step || 'PAYMENT',
                    reason: response.error.reason || 'Payment failure',
                    orderId: response.error.metadata?.order_id || orderData.orderId,
                    paymentId: response.error.metadata?.payment_id || null
                };

                try {
                    await handlePaymentFailure(failureData);
                } catch (error) {
                    console.error('Failed to handle payment failure:', error);
                }

                showSnackbar(`Payment failed: ${failureData.description}`, 'error');
                setIsProcessing(false);
            });

            setTimeout(() => {
                try {
                    rzp.open();
                } catch (error) {
                    console.error('Error opening Razorpay modal:', error);
                    setIsProcessing(false);
                    showSnackbar('Failed to open payment modal. Please try again.', 'error');
                }
            }, 100);

        } catch (error: any) {
            console.error('Payment initiation failed:', error);

            const failureData = {
                code: 'PAYMENT_INIT_FAILED',
                description: error.message || 'Failed to initiate payment',
                source: 'CLIENT',
                step: 'INITIALIZATION',
                reason: 'Payment initialization error',
                orderId: null,
                paymentId: null
            };

            try {
                await handlePaymentFailure(failureData);
            } catch (failureError) {
                console.error('Failed to handle payment failure:', failureError);
            }

            showSnackbar(`Failed to initiate payment: ${error.message || 'Please try again.'}`, 'error');
            setIsProcessing(false);
        }
    };

    const handlePaymentVerification = async (paymentResponse: any) => {
        try {
            const paymentData = {
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                payment_mode: "online"
            };

            const verificationResult = await confirmPayment(paymentData);

            if (verificationResult.status === 'Success') {
                try {
                    localStorage.removeItem('yourapp_cart');
                } catch (error) {
                    console.warn('Could not clear cart from localStorage:', error);
                }

                // Show success result
                setPaymentResultData({
                    status: 'success',
                    orderDetails: {
                        orderId: paymentResponse.razorpay_order_id,
                        amount: cartTotals.totalAmount,
                        paymentId: paymentResponse.razorpay_payment_id,
                        items: cartItems.map(item => ({
                            name: item.name,
                            quantity: item.quantity,
                            price: item.price
                        })),
                        address: userAddress!
                    }
                });
                setShowPaymentResult(true);
                onClose(); // Close cart sidebar

            } else {
                throw new Error(verificationResult.message || 'Payment verification failed');
            }
        } catch (error: any) {
            // Show failure result
            setPaymentResultData({
                status: 'failed'
            });
            setShowPaymentResult(true);
            onClose(); // Close cart sidebar

            const failureData = {
                code: error?.response?.data?.code || 'VERIFICATION_FAILED',
                description: error?.response?.data?.description || error.message || 'Payment verification failed',
                source: error?.response?.data?.source || 'PAYMENT_VERIFICATION',
                step: error?.response?.data?.step || 'VERIFICATION',
                reason: error?.response?.data?.reason || 'Verification error occurred',
                orderId: paymentResponse.razorpay_order_id,
                paymentId: paymentResponse.razorpay_payment_id
            };

            try {
                await handlePaymentFailure(failureData);
            } catch (failureError) {
                console.error('Failed to log payment failure:', failureError);
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const getFooterButton = () => {
        if (!isLoggedIn) {
            return (
                <button
                    className="cart-login-btn"
                    onClick={handleLoginForCheckout}
                    disabled={isProcessing}
                >
                    Login to Checkout
                </button>
            );
        }

        if (!userAddress) {
            return (
                <button
                    className="cart-login-btn"
                    onClick={handleDirectAddAddress}
                    disabled={isProcessing}
                >
                    Add Address to Checkout
                </button>
            );
        }

        return (
            <button
                className="cart-login-btn"
                onClick={handlePayment}
                disabled={isProcessing}
            >
                {isProcessing ? 'Processing...' : 'Proceed to Payment'}
            </button>
        );
    };

    // Calculate remaining for free delivery
    const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartTotals.itemTotal);

    return (
        <>
            {isOpen && <div className="cart-overlay" onClick={onClose} />}
            <div className={`cart-sidebar ${isOpen ? 'cart-sidebar-open' : ''}`}>
                <div className="cart-header">
                    <h2 className="cart-title">My Cart ({cartItems.length})</h2>
                    <button className="cart-close-btn" onClick={onClose} aria-label="Close cart">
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
                            {/* Rest of your JSX remains the same */}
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
                                                    <button
                                                        className="cart-change-address-btn"
                                                        onClick={() => setShowAddressSelection(true)}
                                                    >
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
                                                    <button className="cart-change-address-btn" onClick={handleDirectAddAddress}>
                                                        + Add Address
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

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

                            <CouponSection
                                cartTotal={cartTotals.itemTotal}
                                appliedCoupon={appliedCoupon}
                                onApplyCoupon={handleApplyCoupon}
                                onRemoveCoupon={handleRemoveCoupon}
                                showSnackbar={showSnackbar}
                            />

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
                                                <span className="cart-item-current-price">₹{item.price?.toFixed(2)}</span>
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
                                            {detail.discountedValue === 'FREE' ? (
                                                <>
                                                    <span className="cart-bill-original">₹{detail.value}</span>
                                                    <span className="cart-bill-free">FREE</span>
                                                </>
                                            ) : detail.discountedValue ? (
                                                <>
                                                    <span className="cart-bill-original">₹{detail.value}</span>
                                                    <span className="cart-bill-current">₹{detail.discountedValue}</span>
                                                </>
                                            ) : (
                                                <span className="cart-bill-current">₹{detail.value}</span>
                                            )}

                                            {/* Show total saving if present */}
                                            {detail.totalSaving && (
                                                <span className="cart-bill-free">You Save ₹{detail.totalSaving}</span>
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
                        {/* Savings banner at the top of footer */}
                        {cartTotals.totalSaving > 0 && (
                            <div className="cart-footer-savings">
                                <span className="cart-footer-savings-text">🎉 Cheers! You saved ₹{cartTotals.totalSaving.toFixed(2)}</span>
                            </div>
                        )}

                        {/* Original footer content */}
                        <div className="cart-footer-content">
                            <div className="cart-footer-total">
                                <div className="cart-footer-amount">₹{cartTotals.totalAmount.toFixed(2)}</div>
                                <div className="cart-footer-label">TOTAL</div>
                            </div>
                            {getFooterButton()}
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                onLoginSuccess={handleLoginSuccess}
            />

            <AddressSelectionModal
                isOpen={showAddressSelection}
                onClose={() => setShowAddressSelection(false)}
                onAddressSelect={handleAddressSelect}
                onAddNewAddress={handleAddNewAddressFromModal}
                currentAddress={userAddress}
            />

            <AddressFormModal
                isOpen={showAddressForm}
                onClose={handleAddressFormClose}
                onSave={handleAddressFormSave}
                editingAddress={null}
            />

            <PaymentResult
                isOpen={showPaymentResult}
                onClose={() => setShowPaymentResult(false)}
                status={paymentResultData.status}
                orderDetails={paymentResultData.orderDetails}
                onContinueShopping={handleContinueShopping}
                onViewOrderDetails={handleViewOrderDetails}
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
