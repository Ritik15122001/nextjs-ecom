//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useEffect } from 'react';

interface BannerData {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    buttonText: string;
    backgroundColor: string;
    textColor: string;
    buttonColor: string;
}

const BannerCarousel: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const autoSwapInterval = 5000;

    const dummyBanners: BannerData[] = [
        {
            id: 1,
            title: 'Back to School Sale',
            subtitle: 'Everything you need',
            description: 'Notebooks, pens, pencils & more',
            buttonText: 'Shop Now',
            backgroundColor: '#d0f0f7', // light tone of --color-primary
            textColor: '#1895be',       // --color-primary
            buttonColor: '#1895be',
        },
        {
            id: 2,
            title: 'Premium Writing Tools',
            subtitle: 'Elevate your writing',
            description: 'Luxury pens, journals & stationery sets',
            buttonText: 'Explore',
            backgroundColor: '#ffe6db', // light tone of --color-secondary
            textColor: '#ff5722',       // --color-secondary
            buttonColor: '#ff5722',
        },
        {
            id: 3,
            title: 'Art & Craft Supplies',
            subtitle: 'Create, Craft, Inspire!',
            description: 'Up to 30% OFF on art & craft kits',
            buttonText: 'View Deals',
            backgroundColor: '#e0f7fa', // soft blue background
            textColor: '#1895be',
            buttonColor: '#1895be',
        },
        {
            id: 4,
            title: 'Office Essentials',
            subtitle: 'Stock up your workspace',
            description: 'Files, organizers & desk accessories',
            buttonText: 'Order Now',
            backgroundColor: '#fbe9e7', // pastel coral
            textColor: '#ff5722',
            buttonColor: '#ff5722',
        },
        {
            id: 5,
            title: 'Notebook Collection',
            subtitle: 'Find your perfect notebook',
            description: 'Wide variety of sizes and styles',
            buttonText: 'Browse',
            backgroundColor: '#f5f5f5', // --color-background
            textColor: '#333',          // --color-text
            buttonColor: '#1895be',
        }
    ];


    useEffect(() => {
        if (dummyBanners.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) =>
                prevIndex === dummyBanners.length - 1 ? 0 : prevIndex + 1
            );
        }, autoSwapInterval);

        return () => clearInterval(interval);
    }, [dummyBanners.length]);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    const goToPrevious = () => {
        setCurrentIndex(currentIndex === 0 ? dummyBanners.length - 1 : currentIndex - 1);
    };

    const goToNext = () => {
        setCurrentIndex(currentIndex === dummyBanners.length - 1 ? 0 : currentIndex + 1);
    };

    if (dummyBanners.length === 0) return null;

    return (
        <div className="banner-carousel">
            <div className="carousel-container">
                <div
                    className="carousel-slide"
                    style={{
                        backgroundColor: dummyBanners[currentIndex].backgroundColor,
                        color: dummyBanners[currentIndex].textColor,
                    }}
                >
                    <div className="slide-content">
                        <h2 className="slide-title">{dummyBanners[currentIndex].title}</h2>
                        {dummyBanners[currentIndex].subtitle && (
                            <p className="slide-subtitle">{dummyBanners[currentIndex].subtitle}</p>
                        )}
                        <p className="slide-description">{dummyBanners[currentIndex].description}</p>
                        <button
                            className="slide-button"
                            style={{
                                backgroundColor: dummyBanners[currentIndex].buttonColor,
                                color: 'white',
                            }}
                        >
                            {dummyBanners[currentIndex].buttonText}
                        </button>
                    </div>
                </div>
            </div>

            <div className="carousel-dots">
                {dummyBanners.map((_, index) => (
                    <button
                        key={index}
                        className={`dot ${index === currentIndex ? 'active' : ''}`}
                        onClick={() => goToSlide(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        style={{
                            backgroundColor: index === currentIndex ?
                                dummyBanners[currentIndex].buttonColor : '#ccc'
                        }}
                    />
                ))}
            </div>

            {dummyBanners.length > 1 && (
                <>
                    <button
                        className="carousel-arrow prev-arrow"
                        onClick={goToPrevious}
                        aria-label="Previous slide"
                        style={{ color: dummyBanners[currentIndex].textColor }}
                    >
                        &#8249;
                    </button>
                    <button
                        className="carousel-arrow next-arrow"
                        onClick={goToNext}
                        aria-label="Next slide"
                        style={{ color: dummyBanners[currentIndex].textColor }}
                    >
                        &#8250;
                    </button>
                </>
            )}
        </div>
    );
};

export default BannerCarousel;