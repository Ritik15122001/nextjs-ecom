// @ts-ignore
// @ts-nocheck
// components/HomeContent.jsx
"use client";
import React, { useEffect, useState } from 'react';

// Import components
import HeroSection from '../component/HeroSection';
import DiscountBanner from '../component/DiscountBanner';
import CreativitySection from '../component/CreativitySection';
import ExploreCategories from '../component/ExploreCategories';
import BannerCarousel from '../component/Common/BannerCarousel';
import FeaturesSection from '../component/FeatureSection';
import WhyChooseUs from '../component/WhyChooseUs';
import ProductsSection from '../component/ProductSection';
import ShopByBrand from '../component/ShopByBrand';
import AppDownloadBanner from '../component/AppDownloadBanner';

// Import cart-related components
import ViewCartBanner from './Common/ViewCartBanner';
import CartSidebar from './Common/CartSideBar';
import { useCart } from '../context/CartContext';

// Import separated components and hooks
import { LoadingOverlay } from './Common/CircularLoading';
import { getHomeData } from '../services/api';

// Main Content Component
const MainContent = ({ homeData }) => {
    const products = homeData?.products?.[1] || [];
    const categories = homeData?.categories;
    const popularProducts = homeData?.products?.[2] || [];
    const newProducts = homeData?.products?.[3] || [];

    return (
        <div className="main-content">
            <HeroSection />
            <ExploreCategories categories={categories} />
            <FeaturesSection />
            <ProductsSection
                title={homeData?.products?.[0]?.title}
                products={homeData?.products?.[0]?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[0]?.bgColor}
            />
            <ProductsSection
                displayMode={popularProducts.displayMode}
                title={popularProducts.title}
                products={popularProducts?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[2]?.bgColor}
            />
            <ProductsSection
                displayMode={newProducts.displayMode}
                title={newProducts.title}
                products={newProducts?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[3]?.bgColor}
            />
            <ProductsSection
                displayMode={products.displayMode}
                title={products.title}
                products={products?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[1]?.bgColor}
            />
            <ProductsSection
                displayMode={homeData?.products?.[4]?.displayMode}
                title={homeData?.products?.[4]?.title}
                products={homeData?.products?.[4]?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[4]?.bgColor}
            />
            <DiscountBanner />
            <CreativitySection />
            <ShopByBrand brands={homeData?.products?.[8]?.subCategories} />
            <ProductsSection
                displayMode={homeData?.products?.[5]?.displayMode}
                title={homeData?.products?.[5]?.title}
                products={homeData?.products?.[5]?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[5]?.bgColor}
            />
            <ProductsSection
                displayMode={homeData?.products?.[6]?.displayMode}
                title={homeData?.products?.[6]?.title}
                products={homeData?.products?.[6]?.productDetails}
                showNavigation={true}
                bgcolor={homeData?.products?.[6]?.bgColor}
            />
            <BannerCarousel />
            <WhyChooseUs />
            <AppDownloadBanner />
        </div>
    );
};

export default function HomeContent() {
    const [homeData, setHomeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const { cartItems } = useCart();

    const fetchHomeData = async () => {
        setLoading(true);
        try {
            const response = await getHomeData();
            setHomeData(response);
        } catch (error) {
            console.error('Error fetching home data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHomeData();
    }, []);

    // Cart Sidebar reopen logic
    useEffect(() => {
        const shouldReopenSidebar = localStorage.getItem('reopenCartSidebar');
        if (shouldReopenSidebar === 'true') {
            localStorage.removeItem('reopenCartSidebar');
            setTimeout(() => {
                setIsCartOpen(true);
            }, 500);
        }
    }, [homeData]);

    if (loading || !homeData) {
        return <LoadingOverlay />;
    }

    return (
        <>
            {/* Main Content */}
            <MainContent homeData={homeData} />

            {/* View Cart Banner */}
            <ViewCartBanner />

            {/* Cart Sidebar */}
            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cartItems={cartItems}
                onUpdateQuantity={(itemId, newQuantity) => {
                    console.log('Update quantity:', itemId, newQuantity);
                }}
                onRemoveItem={(itemId) => {
                    console.log('Remove item:', itemId);
                }}
            />
        </>
    );
}
