'use client';
import React from 'react';
import { Apple, Play } from 'lucide-react';

interface AppDownloadBannerProps {
    title?: string;
    subtitle?: string;
    googlePlayUrl?: string;
    appStoreUrl?: string;
    backgroundColor?: string;
    textColor?: string;
    className?: string;
}

const AppDownloadBanner: React.FC<AppDownloadBannerProps> = ({
    title = 'For better experience, download',
    subtitle = 'Your NoteBook App',
    googlePlayUrl = 'https://play.google.com/store/apps/details?id=in.yournotebook.your_notebook&hl=en_IN',
    appStoreUrl = 'https://play.google.com/store/apps/details?id=in.yournotebook.your_notebook&hl=en_IN',
    backgroundColor = '#e8e8e8',
    textColor = '#1a1a1a',
    className = '',
}) => {
    const handleGooglePlayClick = () => {
        window.open(googlePlayUrl, '_blank');
    };

    const handleAppStoreClick = () => {
        window.open(appStoreUrl, '_blank');
    };

    return (
        <div
            className={`app-download-banner ${className}`}
            style={{ backgroundColor, color: textColor }}
        >
            <div className="app-download-container">
                <div className="app-download-content">
                    <div className="app-download-text">
                        <h2 className="app-download-title">{title}</h2>
                        <h2 className="app-download-subtitle">{subtitle}</h2>
                    </div>

                    <div className="app-download-buttons">
                        <button
                            className="download-button google-play-button"
                            onClick={handleGooglePlayClick}
                            aria-label="Download on Google Play"
                        >
                            <div className="button-icon">
                                <Play size={20} color="#34A853" />
                            </div>
                            <div className="button-text">
                                <span className="button-subtitle">GET IT ON</span>
                                <span className="button-title">Google Play</span>
                            </div>
                        </button>

                        <button
                            className="download-button app-store-button"
                            onClick={handleAppStoreClick}
                            aria-label="Download on the App Store"
                        >
                            <div className="button-icon">
                                <Apple size={20} color="#ffffff" />
                            </div>
                            <div className="button-text">
                                <span className="button-subtitle">Download on the</span>
                                <span className="button-title">App Store</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppDownloadBanner;
