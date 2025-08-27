// hooks/useMobile.js
"use client";
import { useEffect, useState } from 'react';

// Custom hook to detect mobile devices
export const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkIsMobile = () => {
            // Check user agent
            const userAgent = navigator.userAgent || navigator.vendor || window.opera;
            const mobileRegex = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
            const isMobileUA = mobileRegex.test(userAgent.toLowerCase());

            // Check screen size
            const isMobileScreen = window.innerWidth < 768;

            // Check for touch capability
            const hasTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

            setIsMobile(isMobileUA || (isMobileScreen && hasTouchScreen));
        };

        checkIsMobile();
        window.addEventListener('resize', checkIsMobile);

        return () => window.removeEventListener('resize', checkIsMobile);
    }, []);

    return isMobile;
};

// Custom mobile pull-to-refresh hook with better touch handling
export const useMobilePullToRefresh = (onRefresh) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const [startY, setStartY] = useState(0);
    const [isPulling, setIsPulling] = useState(false);

    useEffect(() => {
        let touchStartY = 0;
        let isScrolling = false;
        const pullThreshold = 100;
        const maxPullDistance = 150;

        const handleTouchStart = (e) => {
            // Only start pull-to-refresh if we're at the top of the page
            if (window.scrollY === 0 && !isRefreshing) {
                touchStartY = e.touches[0].clientY;
                setStartY(touchStartY);
                isScrolling = false;
            }
        };

        const handleTouchMove = (e) => {
            if (window.scrollY === 0 && !isRefreshing && touchStartY > 0) {
                const currentY = e.touches[0].clientY;
                const distance = currentY - touchStartY;

                // Only handle downward pulls
                if (distance > 0) {
                    // Determine if this is a pull gesture or regular scroll
                    const velocity = distance / (Date.now() - startY || 1);

                    if (distance > 10 && distance < maxPullDistance) {
                        // This is a pull gesture, prevent default scrolling
                        e.preventDefault();
                        setPullDistance(distance);
                        setIsPulling(true);
                        isScrolling = false;
                    } else if (distance <= 10) {
                        // This might be regular scrolling, allow it
                        isScrolling = true;
                        setIsPulling(false);
                        setPullDistance(0);
                    }
                } else {
                    // Upward movement, definitely scrolling
                    isScrolling = true;
                    setIsPulling(false);
                    setPullDistance(0);
                }
            }
        };

        const handleTouchEnd = () => {
            if (!isScrolling && isPulling && pullDistance > pullThreshold && !isRefreshing) {
                setIsRefreshing(true);
                onRefresh().finally(() => {
                    setTimeout(() => {
                        setIsRefreshing(false);
                        setPullDistance(0);
                        setIsPulling(false);
                    }, 500);
                });
            } else {
                setPullDistance(0);
                setIsPulling(false);
            }
            touchStartY = 0;
            isScrolling = false;
        };

        // Use passive: false only for touchmove when we need to preventDefault
        const touchMoveOptions = { passive: false };
        const touchOptions = { passive: true };

        document.addEventListener('touchstart', handleTouchStart, touchOptions);
        document.addEventListener('touchmove', handleTouchMove, touchMoveOptions);
        document.addEventListener('touchend', handleTouchEnd, touchOptions);
        document.addEventListener('touchcancel', handleTouchEnd, touchOptions);

        return () => {
            document.removeEventListener('touchstart', handleTouchStart);
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
            document.removeEventListener('touchcancel', handleTouchEnd);
        };
    }, [pullDistance, isRefreshing, onRefresh, isPulling, startY]);

    return { isRefreshing, pullDistance, isPulling };
};