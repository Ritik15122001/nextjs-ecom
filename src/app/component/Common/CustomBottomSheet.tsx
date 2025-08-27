// components/CustomBottomSheet.tsx
import { useState } from 'react';

interface CustomBottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

const CustomBottomSheet: React.FC<CustomBottomSheetProps> = ({ isOpen, onClose }) => {
    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div className="bottom-sheet-overlay" onClick={onClose}>
                    <div className="bottom-sheet-container" onClick={(e) => e.stopPropagation()}>
                        {/* Close button */}
                        <button className="close-btn" onClick={onClose}>
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M18 6L6 18M6 6L18 18"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        {/* Phone mockups section */}
                        <div className="phone-mockups">
                            <div className="phone phone-left">
                                <div className="phone-screen">
                                    <div className="phone-header">
                                        <div className="phone-notch"></div>
                                    </div>
                                    <div className="phone-content yellow-bg">
                                        <div className="delivery-info">
                                            <div className="delivery-text">
                                                <span className="delivery-time">8 minutes</span>
                                                <span className="delivery-subtitle">Delivery in 8 minutes</span>
                                            </div>
                                        </div>
                                        <div className="product-grid">
                                            <div className="product-item"></div>
                                            <div className="product-item"></div>
                                            <div className="product-item"></div>
                                            <div className="product-item"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="phone phone-center">
                                <div className="phone-screen">
                                    <div className="phone-header">
                                        <div className="phone-notch"></div>
                                    </div>
                                    <div className="phone-content white-bg">
                                        <div className="app-grid">
                                            <div className="app-item app-red"></div>
                                            <div className="app-item app-blue"></div>
                                            <div className="app-item app-orange"></div>
                                            <div className="app-item app-green"></div>
                                            <div className="app-item app-purple"></div>
                                            <div className="app-item app-yellow"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="phone phone-right">
                                <div className="phone-screen">
                                    <div className="phone-header">
                                        <div className="phone-notch"></div>
                                    </div>
                                    <div className="phone-content green-bg">
                                        <div className="map-content">
                                            <div className="location-pin"></div>
                                            <div className="map-lines">
                                                <div className="map-line"></div>
                                                <div className="map-line"></div>
                                                <div className="map-line"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* YourNoteBook logo */}
                        <div className="logo-container">
                            <div className="yournotebook-logo">
                                <span className="logo-text">YourNoteBook</span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="bottom-sheet-content">
                            <h2 className="main-heading">Get the YourNoteBook app for</h2>
                            <h1 className="highlight-heading">Free delivery</h1>
                            <p className="subtitle">ON FIRST 10 ORDERS</p>
                        </div>

                        {/* Buttons */}
                        <div className="button-container">
                            <button
                                className="download-btn"
                                onClick={() => window.open('https://play.google.com/store/apps/details?id=in.yournotebook.your_notebook', '_blank')}
                            >
                                Download the app now
                            </button>

                            <button className="continue-btn" onClick={onClose}>
                                Continue on web
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CustomBottomSheet;
