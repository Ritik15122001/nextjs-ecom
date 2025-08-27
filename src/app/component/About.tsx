import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Award, Heart, Shield, Loader2 } from 'lucide-react';
import ProductHeader from './ProductHeader';
import Footer from './Footer';

interface AboutProps {
    onBack: () => void;
}

const About: React.FC<AboutProps> = ({ onBack }) => {
    const [loading, setLoading] = useState(true);


    
    useEffect(() => {
        // Simulate loading delay or fetch data here if needed
        const timer = setTimeout(() => setLoading(false), 500); // Adjust time as needed
        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Loader2 className="animate-spin" size={50} />
                <p style={{ marginTop: '10px' }}>Loading...</p>
            </div>
        );
    }

    // Return your existing page content once loading finishes
    return (
        <>
            <ProductHeader />
            <div className="order-detail-sticky-header">
                <button className="order-detail-back-button" onClick={onBack}>
                    <ArrowLeft size={20} />
                </button>
                <h1 className="order-detail-header-title">About</h1>
            </div>
            <div className="account-section-container">
                {/* Existing content unchanged */}
                <div className="account-section-content">
                    <div className="about-content">
                        <div className="about-hero">
                            <h3>Welcome to YourNoteBook</h3>
                            <p>Your one-stop destination for all stationery needs. We have been serving customers since 2020 with quality products and excellent service.</p>
                        </div>
                        <div className="about-features">
                            <div className="about-feature">
                                <div className="about-feature-icon">
                                    <Users size={24} />
                                </div>
                                <div className="about-feature-content">
                                    <h4>Trusted by Thousands</h4>
                                    <p>Over 50,000+ satisfied customers across the country trust us for their stationery needs.</p>
                                </div>
                            </div>
                            <div className="about-feature">
                                <div className="about-feature-icon">
                                    <Award size={24} />
                                </div>
                                <div className="about-feature-content">
                                    <h4>Quality Products</h4>
                                    <p>We source only the finest stationery items from trusted manufacturers and brands.</p>
                                </div>
                            </div>
                            <div className="about-feature">
                                <div className="about-feature-icon">
                                    <Heart size={24} />
                                </div>
                                <div className="about-feature-content">
                                    <h4>Customer First</h4>
                                    <p>Your satisfaction is our priority. We're here to serve you with dedication and care.</p>
                                </div>
                            </div>
                            <div className="about-feature">
                                <div className="about-feature-icon">
                                    <Shield size={24} />
                                </div>
                                <div className="about-feature-content">
                                    <h4>Secure & Reliable</h4>
                                    <p>Safe payment processing and reliable delivery ensure a worry-free shopping experience.</p>
                                </div>
                            </div>
                        </div>
                        <div className="about-mission">
                            <h4>Our Mission</h4>
                            <p>To make quality stationery accessible to students, professionals, and businesses across India. We believe that the right tools can inspire creativity and boost productivity.</p>
                        </div>
                        <div className="about-contact-info">
                            <h4>Get in Touch</h4>
                            <p>
                                Email: support@yournotebook.com<br />
                                Phone: +91-1234567890<br />
                                Address: 123 Business Street, Mumbai, Maharashtra 400001
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default About;
