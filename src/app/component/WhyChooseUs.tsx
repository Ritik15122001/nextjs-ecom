'use client';
import React from 'react';

const features = [
    {
        title: 'Easy Returns & Refund',
        image: 'images/why-1.svg', // Replace with your actual path
    },
    {
        title: 'Safe Delivery',
        image: 'images/why-2.svg',
    },
    {
        title: 'Super Fast Delivery',
        image: 'images/why-3.svg',
    },
    {
        title: 'Best Prices & Offers',
        image: 'images/why-4.svg',
    },
];

const WhyChooseUs = () => {
    return (
        <section className="whyChooseUs">
            <h2 className="whyChooseUs-heading">Why You Choose Us?</h2>
            <div className="whyChooseUs-grid">
                {features.map((feature, index) => (
                    <div key={index} className="whyChooseUs-card">
                        <div className="whyChooseUs-iconContainer">
                            <img src={feature.image} alt={feature.title} className="whyChooseUs-icon" />
                        </div>
                        <h3 className="whyChooseUs-title">{feature.title}</h3>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default WhyChooseUs;
