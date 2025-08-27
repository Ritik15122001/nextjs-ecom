//@ts-ignore
//@ts-nocheck
'use client';
import React from 'react';
import { ShoppingCart, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '@/app/context/LanguageContext';
import { useCart } from '@/app/context/CartContext';
import CartSidebar from './CartSideBar';

const ViewCartBanner: React.FC = () => {
    const { t } = useLanguage();
    const {
        showCartBanner,
        setShowCartBanner,
        getTotalItems,
        getTotalAmount,
        cartItems
    } = useCart();

    const [isCartOpen, setIsCartOpen] = React.useState(false);

    if (!showCartBanner) return null;

    const totalItems = getTotalItems();
    const totalAmount = getTotalAmount();

    const handleViewCartClick = (e: React.MouseEvent) => {
        console.log("click --")
        e.stopPropagation();
        setIsCartOpen(true);
    };

    const handleCloseClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowCartBanner(false);
    };

    return (
        <>
            <div className="view-cart-banner">
                <div className="view-cart-banner-content">
                    <div className="view-cart-banner-info">
                        <div className="view-cart-banner-icon-container">
                            <ShoppingCart className="view-cart-banner-icon" />
                        </div>
                        <div className="view-cart-banner-text">
                            <span className="view-cart-banner-count">
                                {totalItems} {totalItems === 1 ? 'item' : 'items'}
                            </span>
                            {/* <span className="view-cart-banner-amount">
                                {new Intl.NumberFormat('en-IN', {
                                    style: 'currency',
                                    currency: 'INR',
                                }).format(totalAmount)}
                            </span> */}
                        </div>
                    </div>

                    <div className="view-cart-banner-actions">
                        <button
                            className="view-cart-banner-button"
                            onClick={handleViewCartClick}
                            aria-label={t("view_cart") || "View Cart"}
                        >
                            <span className="view-cart-banner-button-text">
                                {t("view_cart") || "View Cart"}
                            </span>
                            <ChevronRight className="view-cart-banner-button-icon" />
                        </button>

                        {/* <button
                            className="view-cart-banner-close-button"
                            onClick={handleCloseClick}
                            aria-label="Close cart banner"
                        >
                            <X className="view-cart-banner-close-icon" />
                        </button> */}
                    </div>
                </div>
            </div>

            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cartItems={cartItems}
                onUpdateQuantity={function (itemId: number, newQuantity: number): void {
                    // This should be implemented to use the cart context
                    console.log('Update quantity:', itemId, newQuantity);
                }}
                onRemoveItem={function (itemId: number): void {
                    // This should be implemented to use the cart context
                    console.log('Remove item:', itemId);
                }}
            />
        </>
    );
};

export default ViewCartBanner;