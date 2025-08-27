//@ts-ignore
//@ts-nocheck
'use client';
import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ApiBrand {
    title: string;
    image: string;
    link: string;
}

interface ShopByBrandProps {
    title?: string;
    brands: ApiBrand[];
    showNavigation?: boolean;
    onBrandClick?: (brand: {
        id: number;
        name: string;
        image: string;
        slug?: string;
    }) => void;
}

const BASE_IMAGE_URL = 'https://yournotebookprod.blob.core.windows.net/assets/category/wcdn/';

const ShopByBrand: React.FC<ShopByBrandProps> = ({
    title = 'Shop By Brand',
    brands = [],
    showNavigation = true,
    onBrandClick
}) => {
    const router = useRouter();
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    // Check scroll position and update button states
    const updateScrollButtons = () => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            const scrollLeft = container.scrollLeft;
            const scrollWidth = container.scrollWidth;
            const clientWidth = container.clientWidth;

            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
        }
    };

    // Update scroll buttons on mount and resize
    useEffect(() => {
        updateScrollButtons();

        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener('scroll', updateScrollButtons);
            window.addEventListener('resize', updateScrollButtons);

            return () => {
                container.removeEventListener('scroll', updateScrollButtons);
                window.removeEventListener('resize', updateScrollButtons);
            };
        }
    }, [brands]);

    const handleScroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            const scrollAmount = direction === 'right' ? 300 : -300;
            container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const handleBrandClick = (brand: ApiBrand, index: number) => {
        const brandSlug = brand.title.toLowerCase().replace(/\s+/g, '-');

        const brandData = {
            id: index,
            name: brand.title,
            image: `${BASE_IMAGE_URL}${brand.image}`,
            slug: brandSlug
        };

        if (onBrandClick) {
            onBrandClick(brandData);
        } else {
            router.push(`/brand-products/${brandSlug}`);
        }
    };

    return (
        <section className="shop-by-brand-container">
            <div className="shop-by-brand-wrapper">
                <div className="shop-by-brand-inner">
                    <div className="shop-by-brand-header">
                        <h2 className="shop-by-brand-title">{title}</h2>
                    </div>

                    <div className="shop-by-brand-scroll-wrapper">
                        {/* Overlay scroll buttons positioned on left and right sides */}
                        {showNavigation && brands.length > 0 && (
                            <>
                                <button
                                    className={`brand-scroll-btn left ${!canScrollLeft ? 'disabled' : ''}`}
                                    onClick={() => handleScroll('left')}
                                    disabled={!canScrollLeft}
                                    aria-label="Previous brands"
                                >
                                    <ChevronLeft size={20} />
                                </button>

                                <button
                                    className={`brand-scroll-btn right ${!canScrollRight ? 'disabled' : ''}`}
                                    onClick={() => handleScroll('right')}
                                    disabled={!canScrollRight}
                                    aria-label="Next brands"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}

                        <div className="shop-by-brand-scroll-container">
                            <div className="shop-by-brand-grid" ref={scrollContainerRef}>
                                {brands.length > 0 ? (
                                    brands.map((brand, index) => (
                                        <div
                                            key={index}
                                            className="brand-card"
                                            onClick={() => handleBrandClick(brand, index)}
                                            role="button"
                                            tabIndex={0}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="brand-image-container">
                                                <img
                                                    src={`${BASE_IMAGE_URL}${brand.image}`}
                                                    alt={brand.title}
                                                    className="brand-image"
                                                    loading="lazy"
                                                />
                                            </div>
                                            <div className="brand-name-container">
                                                <span className="brand-name">{brand.title}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-brands-message">
                                        <p>No brands available</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ShopByBrand;
