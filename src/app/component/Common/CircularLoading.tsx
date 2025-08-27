//@ts-ignore
//@ts-nocheck
// components/LoadingComponents.jsx
"use client";
import React from 'react';

// Circular Loader Component
export const CircularLoader = ({ size = 40, strokeWidth = 3, className = "" }) => (
    <div className={`circular-loader ${className}`}>
        <svg className="animate-spin" width={size} height={size} viewBox="0 0 50 50">
            <circle
                className="path-bg"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth={strokeWidth}
            />
            <circle
                className="path animate-dash"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray="31.416"
                strokeDashoffset="31.416"
            />
            <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
            </defs>
        </svg>
    </div>
);

// Top Loading Bar Component
export const TopLoadingBar = ({ isVisible }) => (
    <div className={`top-loading-bar ${isVisible ? 'visible' : ''}`}>
        <div className="loading-progress"></div>
    </div>
);

// Initial loading overlay
export const LoadingOverlay = () => (
    <div className="loading-overlay">
        <div className="loading-card">
            <CircularLoader size={48} />
            <h3>Loading</h3>
            <p>Please wait...</p>
        </div>
    </div>
);

// Mobile Pull Indicator
export const MobilePullIndicator = ({ isRefreshing, pullDistance, isPulling }) => {
    if (!isPulling && !isRefreshing) return null;

    return (
        <div
            className="mobile-pull-indicator"
            style={{
                transform: `translateY(${Math.min(pullDistance, 80)}px)`,
                opacity: isPulling || isRefreshing ? 1 : 0
            }}
        >
            {isRefreshing ? (
                <CircularLoader size={32} />
            ) : (
                <div className="pull-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M12 5L12 19M12 19L7 14M12 19L17 14"
                            stroke="#666"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{
                                transform: `rotate(${pullDistance > 80 ? 180 : 0}deg)`,
                                transition: 'transform 0.2s ease'
                            }}
                        />
                    </svg>
                </div>
            )}
        </div>
    );
};