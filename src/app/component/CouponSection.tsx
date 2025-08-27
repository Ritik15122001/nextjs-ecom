//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useEffect } from 'react';
import { Tag, X, Check, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';

interface Coupon {
    id: number;
    code: string;
    title: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    maxDiscount?: number;
    minOrderAmount: number;
    expiryDate: string;
    isActive: boolean;
    usageLimit?: number;
    usedCount?: number;
}

interface AppliedCoupon {
    code: string;
    title: string;
    discountAmount: number;
    discountType: 'percentage' | 'fixed';
}

interface CouponSectionProps {
    cartTotal: number;
    appliedCoupon: AppliedCoupon | null;
    onApplyCoupon: (couponCode: string) => Promise<{ success: boolean; message: string; coupon?: AppliedCoupon }>;
    onRemoveCoupon: () => Promise<void>;
    showSnackbar: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const CouponSection: React.FC<CouponSectionProps> = ({
    cartTotal,
    appliedCoupon,
    onApplyCoupon,
    onRemoveCoupon,
    showSnackbar
}) => {
    const [couponCode, setCouponCode] = useState('');
    const [isApplying, setIsApplying] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [showCouponInput, setShowCouponInput] = useState(false);
    const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);
    const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
    const [isLoadingCoupons, setIsLoadingCoupons] = useState(false);

    // Mock available coupons
    const fetchAvailableCoupons = async () => {
        setIsLoadingCoupons(true);
        try {
            const mockCoupons: Coupon[] = [
                {
                    id: 1,
                    code: 'SAVE10',
                    title: 'Save ₹10',
                    description: 'Get ₹10 off on orders above ₹99',
                    discountType: 'fixed',
                    discountValue: 10,
                    minOrderAmount: 99,
                    expiryDate: '2025-12-31',
                    isActive: true,
                    usageLimit: 100,
                    usedCount: 45
                },
                {
                    id: 2,
                    code: 'WELCOME15',
                    title: 'Welcome Offer',
                    description: 'Get 15% off on your first order',
                    discountType: 'percentage',
                    discountValue: 15,
                    maxDiscount: 50,
                    minOrderAmount: 199,
                    expiryDate: '2025-12-31',
                    isActive: true
                },
                {
                    id: 3,
                    code: 'FIRST20',
                    title: 'First Order',
                    description: 'Get ₹20 off on your first order above ₹149',
                    discountType: 'fixed',
                    discountValue: 20,
                    minOrderAmount: 149,
                    expiryDate: '2025-12-31',
                    isActive: true
                }
            ];

            const validCoupons = mockCoupons.filter(
                coupon => coupon.isActive && cartTotal >= coupon.minOrderAmount
            );

            setAvailableCoupons(validCoupons);
        } catch (error) {
            console.error('Error fetching coupons:', error);
            showSnackbar('Failed to load available coupons', 'error');
        } finally {
            setIsLoadingCoupons(false);
        }
    };

    

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            showSnackbar('Please enter a coupon code', 'warning');
            return;
        }

        setIsApplying(true);
        try {
            const result = await onApplyCoupon(couponCode.trim().toUpperCase());

            if (result.success) {
                setCouponCode('');
                setShowCouponInput(false);
                setShowAvailableCoupons(false);
                showSnackbar(result.message, 'success');
            } else {
                showSnackbar(result.message, 'error');
            }
        } catch (error) {
            console.error('Error applying coupon:', error.Message);
            showSnackbar('Failed to apply coupon', 'error');
        } finally {
            setIsApplying(false);
        }
    };

    const handleRemoveCoupon = async () => {
        setIsRemoving(true);
        try {
            await onRemoveCoupon();
            showSnackbar('Coupon removed successfully', 'success');
        } catch (error) {
            console.error('Error removing coupon:', error);
            showSnackbar('Failed to remove coupon', 'error');
        } finally {
            setIsRemoving(false);
        }
    };

    const handleCouponSelect = (selectedCoupon: Coupon) => {
        setCouponCode(selectedCoupon.code);
        setShowAvailableCoupons(false);
    };

    const calculateDiscount = (coupon: Coupon) => {
        if (coupon.discountType === 'fixed') {
            return Math.min(coupon.discountValue, cartTotal);
        } else {
            const percentageDiscount = (cartTotal * coupon.discountValue) / 100;
            return coupon.maxDiscount
                ? Math.min(percentageDiscount, coupon.maxDiscount)
                : percentageDiscount;
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleApplyCoupon();
        }
    };

    const toggleCouponInput = () => {
        setShowCouponInput(!showCouponInput);
        if (!showCouponInput) {
            setCouponCode('');
            setShowAvailableCoupons(false);
        }
    };

    useEffect(() => {
        if (showAvailableCoupons) {
            fetchAvailableCoupons();
        }
    }, [showAvailableCoupons, cartTotal]);

    return (
        <div className="coupon-section">
            {appliedCoupon ? (
                // Applied Coupon Display
                <div className="applied-coupon">
                    <div className="applied-coupon-content">
                        <div className="applied-coupon-left">
                            <div className="applied-coupon-icon">
                                <Check size={18} className="check-icon" />
                            </div>
                            <div className="applied-coupon-details">
                                <div className="applied-coupon-code">{appliedCoupon.code}</div>
                                <div className="applied-coupon-savings">
                                    You saved ₹{appliedCoupon.discountAmount.toFixed(2)}
                                </div>
                            </div>
                        </div>
                        <button
                            className="remove-coupon-btn"
                            onClick={handleRemoveCoupon}
                            disabled={isRemoving}
                            title="Remove coupon"
                        >
                            {isRemoving ? <Loader2 size={16} className="spinner" /> : <X size={16} />}
                        </button>
                    </div>
                </div>
            ) : (
                // Coupon Input Section
                <div className="coupon-input-section">
                    {/* Coupon Toggle Button */}
                    <button
                        className="coupon-toggle-btn"
                        onClick={toggleCouponInput}
                    >
                        <div className="coupon-toggle-content">
                            <Tag size={20} className="coupon-toggle-icon" />
                            <span className="coupon-toggle-text">Add a coupon code</span>
                        </div>
                        {showCouponInput ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {/* Collapsible Coupon Input */}
                    {showCouponInput && (
                        <div className="coupon-input-container">
                            <div className="coupon-input-row">
                                <input
                                    type="text"
                                    placeholder="Enter coupon code"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                    onKeyPress={handleKeyPress}
                                    className="coupon-input"
                                    disabled={isApplying}
                                    autoFocus
                                />
                                <button
                                    className="apply-coupon-btn"
                                    onClick={handleApplyCoupon}
                                    disabled={isApplying || !couponCode.trim()}
                                >
                                    {isApplying ? <Loader2 size={16} className="spinner" /> : 'Apply'}
                                </button>
                            </div>

                            {/* Available Coupons Toggle */}
                            {/* <button
                                className="view-coupons-btn"
                                onClick={() => setShowAvailableCoupons(!showAvailableCoupons)}
                            >
                                {showAvailableCoupons ? 'Hide available coupons' : 'View available coupons'}
                            </button> */}

                            {/* Available Coupons List */}
                            {showAvailableCoupons && (
                                <div className="available-coupons">
                                    {isLoadingCoupons ? (
                                        <div className="loading-coupons">
                                            <Loader2 size={20} className="spinner" />
                                            <span>Loading coupons...</span>
                                        </div>
                                    ) : availableCoupons.length > 0 ? (
                                        <div className="coupons-list">
                                            {availableCoupons.map((coupon) => (
                                                <div
                                                    key={coupon.id}
                                                    className="coupon-item"
                                                    onClick={() => handleCouponSelect(coupon)}
                                                >
                                                    <div className="coupon-item-content">
                                                        <div className="coupon-item-header">
                                                            <span className="coupon-item-code">{coupon.code}</span>
                                                            <span className="coupon-item-savings">
                                                                Save ₹{calculateDiscount(coupon).toFixed(0)}
                                                            </span>
                                                        </div>
                                                        <div className="coupon-item-title">{coupon.title}</div>
                                                        <div className="coupon-item-description">{coupon.description}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="no-coupons">
                                            <AlertCircle size={20} />
                                            <span>No coupons available for your cart total</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CouponSection;
