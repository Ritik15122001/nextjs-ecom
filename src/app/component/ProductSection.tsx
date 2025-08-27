//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useRef, useEffect } from 'react';
import ProductCard from './ProductCards';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from 'next/navigation';

interface Product {
    id: number;
    name: string;
    category: string;
    code: string;
    unitPrice: number;
    discount: string | null;
    discountedPrice: number;
    inStock: boolean;
    displayImage: string;
    avgRating: number;
    totalRating: number;
    minLimit: number;
    maxLimit: number;
    label?: string;
    image?: string;
    displayMode?: 'list' | 'grid';
}

interface ProductsSectionProps {
    title: string;
    products: Product[];
    showNavigation?: boolean;
    loading?: boolean;
    displayMode?: 'List' | 'Carousel';
    bgcolor?: string;
}

const ProductsSection: React.FC<ProductsSectionProps> = ({
    title,
    products = [],
    showNavigation = true,
    loading = false,
    displayMode,
    bgcolor
}) => {
    const { t } = useLanguage();
    const router = useRouter();
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const itemsPerRow = 4;
    const initialRowsToShow = 2;

    const [isDesktop, setIsDesktop] = useState(false);
    const [visibleCount, setVisibleCount] = useState(6);

    // Detect desktop/mobile viewport
    useEffect(() => {
        const handleResize = () => {
            const desktop = window.innerWidth >= 768;
            setIsDesktop(desktop);
            if (desktop) {
                setVisibleCount(itemsPerRow * initialRowsToShow);
            } else {
                setVisibleCount(6);
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const currentDisplayMode = isDesktop ? 'grid' : (displayMode || products[0]?.displayMode || 'grid');
    const isListMode = currentDisplayMode === 'List';

    // Determine visible products slice based on device type
    const visibleProducts = isDesktop
        ? products.slice(0, visibleCount)
        : isListMode
            ? products.slice(0, visibleCount)
            : products;

    // Check if more products available to show 
    const hasMoreProducts = products.length > visibleProducts.length;

    // Load more: 2 rows more on desktop, 6 more on mobile
    const loadMoreProducts = () => {
        setVisibleCount(prev => prev + (isDesktop ? itemsPerRow * 2 : 6));
    };

    const handleSeeAllClick = () => {
        const titleSlug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        router.push(`/all-products/${titleSlug}`);
    };

    return (
        <section className="product-section-container" >
            <div className="product-section-wrapper">
                <div className="product-section-inner">
                    <div className="product-section-header">
                        <h2 className="product-section-title">{t(title)}</h2>
                        {showNavigation && !isListMode && (
                            <button className="see-all-button" onClick={handleSeeAllClick}>
                                {'See all'}
                            </button>
                        )}
                    </div>

                    <div className={`product-scroll-container ${isListMode ? 'list-mode' : 'grid-mode'}`} style={isDesktop ? { overflowX: 'visible' } : {}}>
                        <div
                            className={`product-section-grid ${isListMode ? 'product-section-list' : 'product-section-scroll'}`}
                            ref={scrollContainerRef}
                            style={isDesktop ? { display: 'grid', gridTemplateColumns: `repeat(${itemsPerRow}, 1fr)`, gap: '1.5rem' } : undefined}
                        >
                            {loading ? (
                                <div className="loading-container">
                                    <p>Loading products...</p>
                                </div>
                            ) : visibleProducts.length > 0 ? (
                                visibleProducts.map((product, index) => (
                                    <ProductCard
                                        key={`${product.id}-${index}`}
                                        product={product}
                                        featured={title === 'new_arrivals'}
                                    />
                                ))
                            ) : (
                                <div className="no-products-message">
                                    <p>{t('no_products_found') || 'No products found'}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {hasMoreProducts && (
                        <div className="see-more-container">
                            <button className="see-more-button" onClick={loadMoreProducts}>
                                {'See More'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductsSection;
