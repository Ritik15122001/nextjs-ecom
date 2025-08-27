//@ts-ignore
//@ts-nocheck
import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface SnackbarProps {
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    isVisible: boolean;
    onClose: () => void;
    duration?: number;
    position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

const Snackbar: React.FC<SnackbarProps> = ({
    message,
    type,
    isVisible,
    onClose,
    duration = 4000,
    position = 'top-right'
}) => {
    const [isAnimating, setIsAnimating] = useState(false);

 useEffect(() => {
        // Toggle .mobile-search-section display when snackbar visibility changes
        const searchSection = document.querySelector('.mobile-search-section');
        if (searchSection) {
            if (isVisible) {
                searchSection.style.display = 'none';
            } else {
                searchSection.style.display = '';
            }
        }
        // Optional cleanup on unmount
        return () => {
            if (searchSection) {
                searchSection.style.display = '';
            }
        };
    }, [isVisible]);

    useEffect(() => {
        if (isVisible) {
            setIsAnimating(true);
            const timer = setTimeout(() => {
                handleClose();
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [isVisible, duration]);


    const handleClose = () => {
        setIsAnimating(false);
        setTimeout(() => {
            onClose();
        }, 300); // Wait for animation to complete
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle className="snackbar-icon" />;
            case 'error':
                return <AlertCircle className="snackbar-icon" />;
            case 'warning':
                return <AlertTriangle className="snackbar-icon" />;
            case 'info':
                return <Info className="snackbar-icon" />;
            default:
                return <Info className="snackbar-icon" />;
        }
    };

    if (!isVisible) return null;

    return (
        <div className={`snackbar-overlay snackbar-${position}`}>
            <div className={`snackbar snackbar-${type} ${isAnimating ? 'snackbar-enter' : 'snackbar-exit'}`}>
                <div className="snackbar-content">
                    <div className="snackbar-icon-container">
                        {getIcon()}
                    </div>
                    <div className="snackbar-message">
                        {message}
                    </div>
                    <button
                        className="snackbar-close-button"
                        onClick={handleClose}
                        aria-label="Close notification"
                    >
                        <X className="snackbar-close-icon" />
                    </button>
                </div>
                <div className={`snackbar-progress snackbar-progress-${type}`} style={{ animationDuration: `${duration}ms` }} />
            </div>
        </div>
    );
};

export default Snackbar;