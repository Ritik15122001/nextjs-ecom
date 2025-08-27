import React from 'react';

const CircularLoader = ({
    size = 50,
    color = "#3B82F6",
    message = "Loading your stationery store...",
    fullScreen = true
}) => {
    if (fullScreen) {
        return (
            <div className="loading-container">
                <div className="loading-spinner" style={{ width: size, height: size }}>
                    <svg viewBox="0 0 50 50" className="loading-svg">
                        <circle
                            cx="25"
                            cy="25"
                            r="20"
                            fill="none"
                            stroke={color}
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray="31.416"
                            strokeDashoffset="31.416"
                            className="loading-circle"
                        />
                    </svg>
                </div>
                <p className="loading-text">{message}</p>
            </div>
        );
    }

    // Inline loader for pull-to-refresh
    return (
        <div className="pull-refresh-loader">
            <div className="pull-refresh-spinner" style={{ width: size * 0.5, height: size * 0.5 }}>
                <svg viewBox="0 0 24 24" className="refresh-icon">
                    <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray="31.416"
                        strokeDashoffset="31.416"
                        className="refresh-circle"
                    />
                </svg>
            </div>
        </div>
    );
};

export default CircularLoader;