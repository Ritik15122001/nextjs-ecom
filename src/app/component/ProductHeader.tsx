//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useLanguage } from '../context/LanguageContext';
import Link from 'next/link';
import CartSidebar from './Common/CartSideBar';
import CustomBottomSheet from './Common/CustomBottomSheet';
import LoginModal from './Common/LoginModal';
import SearchResults from './SearchResults';
import { debounce } from 'lodash';
import { searchSuggetions } from '../services/api';

import {
    Search,
    User,
    ShoppingCart,
    Menu,
    MapPin,
    ChevronDown,
    X,
    Navigation,
    Loader2,
    CheckCircle,
    ChevronLeft,
    ArrowLeft,
    Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PlacePrediction {
    description: string;
    place_id: string;
    structured_formatting: {
        main_text: string;
        secondary_text: string;
    };
}

interface LocationData {
    address: string;
    lat: number;
    lng: number;
    placeId: string;
}

interface ProductHeaderProps {
    accountSection?: string;
    onAccountBack?: () => void;
}

const ProductHeader: React.FC<ProductHeaderProps> = ({
    accountSection = 'main',
    onAccountBack
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const isAccountPage = pathname.startsWith('/account');
    const { isLoggedIn, setIsLoggedIn, userInfo, setUserInfo } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [showMobileSearch, setShowMobileSearch] = React.useState(false);
    const [showClearButton, setShowClearButton] = React.useState(false);
    const [showLocationBottomSheet, setShowLocationBottomSheet] = React.useState(false);

    const [locationSearchQuery, setLocationSearchQuery] = React.useState('');
    const [isLoadingLocation, setIsLoadingLocation] = React.useState(false);
    const [selectedLocation, setSelectedLocation] = React.useState<LocationData | null>(null);
    const [locationPredictions, setLocationPredictions] = React.useState<PlacePrediction[]>([]);
    const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = React.useState(false);
    const [isCartOpen, setIsCartOpen] = React.useState(false);
    const [isBottomSheetOpen, setIsBottomSheetOpen] = React.useState<boolean>(false);
    const [isMobile, setIsMobile] = React.useState<boolean>(false);
    const { t, language, setLanguage } = useLanguage();
    const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
    const placesService = useRef<google.maps.places.PlacesService | null>(null);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = React.useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSearchResults, setShowSearchResults] = React.useState(false);
    const [debouncedSearchQuery, setDebouncedSearchQuery] = React.useState('');
    const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);
    const [isHeaderLoaded, setIsHeaderLoaded] = React.useState(false);
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<google.maps.Map | null>(null);
    const markerRef = useRef<google.maps.Marker | null>(null);
    const [mapCenter, setMapCenter] = React.useState<{ lat: number; lng: number }>({ lat: 28.6139, lng: 77.2090 });

    const GOOGLE_MAPS_API_KEY = 'AIzaSyBbTWMfTCUxQBhDKQuIBwstszwYdtUpuG0';
    const BOTTOM_SHEET_SHOWN_KEY = 'yournotebook_bottom_sheet_shown';

    useEffect(() => {
        const savedLoginState = localStorage.getItem('isLoggedIn');
        const savedUserInfo = localStorage.getItem('userInfo');

        if (savedLoginState && savedUserInfo) {
            setIsLoggedIn(true);
            setUserInfo(JSON.parse(savedUserInfo));
        }
    }, []);

    useEffect(() => {
        const savedLoginState = localStorage.getItem('isLoggedIn');
        const savedUserInfo = localStorage.getItem('userInfo');
        const savedLocation = localStorage.getItem('selectedLocation');

        if (savedLoginState && savedUserInfo) {
            setIsLoggedIn(true);
            setUserInfo(JSON.parse(savedUserInfo));
        }

        if (savedLocation) {
            try {
                const parsedLocation: LocationData = JSON.parse(savedLocation);
                setSelectedLocation(parsedLocation);
            } catch (e) {
                console.error('Failed to parse saved location:', e);
            }
        }

        setIsHeaderLoaded(true);
    }, []);

    useEffect(() => {
        if (searchDebounceRef.current) {
            clearTimeout(searchDebounceRef.current);
        }

        searchDebounceRef.current = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 300);

        return () => {
            if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current);
            }
        };
    }, [searchQuery]);

    const debouncedSearch = useCallback(
        debounce(async (value: string) => {
            if (value.trim()) {
                const results = await searchSuggetions(value);
                setSuggestions(results);
            } else {
                setSuggestions([]);
            }
        }, 300),
        []
    );

    const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);
        setShowClearButton(value.length > 0);
        debouncedSearch(value);
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setSuggestions([]);
        setShowClearButton(false);
        setTimeout(() => {
            const searchInput = document.querySelector('.mobile-search-input') as HTMLInputElement;
            if (searchInput) {
                searchInput.focus();
            }
        }, 50);
    };

    const handleSearchSubmit = (e?: React.FormEvent) => {
        if (e) {
            e.preventDefault();
        }

        if (searchQuery.trim()) {
            router.push(`/search-result?q=${encodeURIComponent(searchQuery.trim())}`);
            setShowMobileSearch(false);
        }
    };

    const handleMobileSearchToggle = () => {
        setShowMobileSearch(!showMobileSearch);
        if (!showMobileSearch) {
            setTimeout(() => {
                const searchInput = document.querySelector('.mobile-search-input') as HTMLInputElement;
                if (searchInput) {
                    searchInput.focus();
                }
            }, 100);
        } else {
            setSearchQuery('');
            setSuggestions([]);
            setShowClearButton(false);
        }
    };

    // In ProductHeader component, add this useEffect for debugging
    React.useEffect(() => {
        console.log('ProductHeader - accountSection prop:', accountSection);
        console.log('ProductHeader - onAccountBack prop:', !!onAccountBack);
    }, [accountSection, onAccountBack]);

    const handleBackClick = () => {
        console.log('=== ProductHeader handleBackClick ===');
        console.log('showMobileSearch:', showMobileSearch);
        console.log('accountSection:', accountSection);
        console.log('window.location.pathname:', window.location.pathname);

        if (showMobileSearch) {
            setShowMobileSearch(false);
            setSearchQuery('');
            setSuggestions([]);
            setShowClearButton(false);
        } else {
            const currentPath = window.location.pathname;

            if (currentPath === '/account/') {
                console.log('On account page');
                if (accountSection && accountSection !== 'main' && onAccountBack) {
                    console.log('In sub-section, calling onAccountBack');
                    onAccountBack();
                } else {
                    console.log('On main account page, going to home');
                    router.push('/');
                }
            } else {
                console.log('Not on account page, using router.back()');
                router.back();
            }
        }
    };


    const handleSearchBack = () => {
        setShowSearchResults(false);
        setSearchQuery('');
        setDebouncedSearchQuery('');
        setShowMobileSearch(false);
        setShowClearButton(false);
    };

    const handleSearchQueryChange = (newQuery: string) => {
        setSearchQuery(newQuery);
    };

    const handleLoginSuccess = (userData?: any) => {
        setIsLoggedIn(true);
        setUserInfo(userData || { phone: 'User logged in' });
    };

    const handleAccountClick = () => {
        if (isLoggedIn) {
            router.push('/account');
        } else {
            setIsLoginModalOpen(true);
        }
    };

    useEffect(() => {
        if (isLoggedIn && userInfo) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userInfo', JSON.stringify(userInfo));
        } else {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userInfo');
        }
    }, [isLoggedIn, userInfo]);

    const handleLogout = () => {
        setIsLoggedIn(false);
        setUserInfo(null);
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userInfo');
        router.push('/');
    };

    // const getDisplayAddress = (address: string) => {
    //     if (address.length > 30) {
    //         return address.substring(0, 30) + '...';
    //     }
    //     return address;
    // };

    useEffect(() => {
        const checkMobile = () => {
            const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
            const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
            const isSmallScreen = window.innerWidth <= 768;

            return isMobileDevice || isSmallScreen;
        };

        const handleResize = () => {
            setIsMobile(checkMobile());
        };

        const mobileCheck = checkMobile();
        setIsMobile(mobileCheck);

        const hasShownBottomSheet = localStorage.getItem(BOTTOM_SHEET_SHOWN_KEY);

        if (mobileCheck && !hasShownBottomSheet && !showSearchResults) {
            setIsBottomSheetOpen(true);
        }

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [showSearchResults]);

    const handleBottomSheetClose = () => {
        setIsBottomSheetOpen(false);
        localStorage.setItem(BOTTOM_SHEET_SHOWN_KEY, 'true');
    };

    const handleLocationClick = () => {
        setShowLocationBottomSheet(true);
    };

    const closeLocationBottomSheet = () => {
        setShowLocationBottomSheet(false);
        setLocationSearchQuery('');
        setLocationPredictions([]);

        if (mapInstanceRef.current) {
            mapInstanceRef.current = null;
        }
        if (markerRef.current) {
            markerRef.current = null;
        }
    };

    const handleCategoryClick = (id: number) => {
        window.location.href = `/categories/${id}`;
    };

    const getDisplayAddress = (address: string) => {
        if (address.length > 30) {
            return address.substring(0, 30) + '...';
        }
        return address;
    };

    if (showSearchResults) {
        return (
            <SearchResults
                searchQuery={debouncedSearchQuery}
                onBack={handleSearchBack}
                onSearchChange={handleSearchQueryChange}
            />
        );
    }

    return (
        <>
            {/* Desktop Header */}
            <header className="header desktop-header">
                <div className="topBar">
                    <div className="topLeft">{t("contact")}</div>
                    <div className="topCenter">
                        Your One-Stop Platform for All Stationery Needs
                    </div>
                    <div className="topRight">
                        {/* <select
                            className="select"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
                            aria-label="Select language"
                        >
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                        </select> */}

                        <select
                            className="select"
                            aria-label="Select location"
                            onClick={handleLocationClick} // runs on click
                        >
                            <option value="">
                                {selectedLocation
                                    ? getDisplayAddress(selectedLocation.address)
                                    : t("location")}
                            </option>
                        </select>
                    </div>
                </div>

                <div className="navbar">
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle mobile menu"
                        title="Menu"
                    >
                        <Menu size={24} aria-hidden="true" />
                    </button>

                    <Link href="/" className="logo-container" aria-label="Go to homepage" title="YourNoteBook - Home">
                        <div>
                            <img
                                src="/logo.jpeg"
                                alt="YourNoteBook brand logo"
                                className="logo-image"
                            />
                        </div>
                        <div className="logo">
                            <span className="logo-ink">Your</span>
                            <span className="logo-nibs">NoteBook</span>
                        </div>
                    </Link>

                    <form onSubmit={handleSearchSubmit} className="search-container">
                        <input
                            type="text"
                            placeholder={t("searchPlaceholder")}
                            className="search-input"
                            value={searchQuery}
                            onChange={handleSearchInputChange}
                            aria-label="Search input"
                        />

                        {suggestions.length > 0 && (
                            <ul className="suggestion-list">
                                {suggestions.map((item, index) => (
                                    <li
                                        key={item.id || index}
                                        onClick={() => {
                                            setSearchQuery(item.name);
                                            setSuggestions([]);
                                            router.push(`/search-result?q=${encodeURIComponent(item.name)}`);
                                        }}
                                        className="suggestion-item"
                                    >
                                        <img
                                            src={`https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${item.displayUrl}`}
                                            alt={item.name}
                                            className="suggestion-image"
                                        />
                                        {item.name}
                                    </li>
                                ))}
                            </ul>
                        )}

                    </form>

                    <div className="header-actions">
                        <div
                            className="action-item account-item"
                            aria-label="User account"
                            title={isLoggedIn ? "Profile" : "Account"}
                            onClick={handleAccountClick}
                            style={{ cursor: 'pointer' }}
                        >
                            <User size={20} className="icon" aria-hidden="true" />
                            <span className="label">{isLoggedIn ? 'Profile' : t("account")}</span>
                        </div>
                        <div
                            className="action-item cart-item-icon"
                            aria-label="Shopping cart"
                            title="Cart"
                            onClick={() => setIsCartOpen(true)}
                            style={{ cursor: 'pointer' }}
                        >
                            <ShoppingCart size={20} className="icon" aria-hidden="true" />
                            <span className="label">{t("cart")}</span>
                        </div>
                    </div>
                </div>

                <nav className={`navigation ${isMenuOpen ? 'mobile-visible' : ''}`} aria-label="Main navigation">
                    <ul className="nav-list">
                        <li className="nav-item" onClick={() => handleCategoryClick(3)}>{t("books")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(4)}>{t("writingInstruments")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(6)}>{t("stationeryEssentials")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(5)}>{t("artAndCrafts")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(14)}>{t("toysAndSports")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(12)}>{t("partySupplies")}</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(17)}>Water Bottles</li>
                        <li className="nav-item" onClick={() => handleCategoryClick(7)}>{t("gifting")}</li>
                    </ul>
                </nav>
            </header>

            {/* New Mobile Header */}
            <header className="mobile-header-new">
                <div className="mobile-header-container">
                    {!showMobileSearch ? (
                        <>
                            <button
                                className="mobile-back-btn"
                                onClick={handleBackClick}
                                aria-label="Go back"
                            >
                                <ChevronLeft size={24} />
                            </button>

                            <div className="mobile-logo-container">
                                <img src="/logo.jpeg" alt="YourNoteBook" className="mobile-logo" />
                                <span className="mobile-logo-text">YourNoteBook</span>
                            </div>

                            <div className="mobile-header-actions">
                                {!isAccountPage && (
                                    <button
                                        className="mobile-action-btn"
                                        onClick={handleMobileSearchToggle}
                                        aria-label="Search"
                                    >
                                        <Search size={20} />
                                    </button>
                                )}

                                {/* <button
                                    className="mobile-action-btn"
                                    aria-label="Filter"
                                >
                                    <Filter size={20} />
                                </button> */}
                            </div>
                        </>
                    ) : (
                        <>
                            <button
                                className="mobile-search-back-btn"
                                onClick={handleBackClick}
                                aria-label="Close search"
                            >
                                <ArrowLeft size={24} />
                            </button>

                            <div className="mobile-search-container">
                                <form onSubmit={handleSearchSubmit} className="mobile-search-form">
                                    <div className="mobile-search-input-wrapper">
                                        <input
                                            type="text"
                                            placeholder="Search for products..."
                                            className="mobile-search-input"
                                            value={searchQuery}
                                            onChange={handleSearchInputChange}
                                            autoFocus
                                        />
                                        {showClearButton && (
                                            <button
                                                type="button"
                                                className="mobile-search-clear-btn"
                                                onClick={handleClearSearch}
                                                aria-label="Clear search"
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            <button
                                className="mobile-search-submit"
                                onClick={handleSearchSubmit}
                                aria-label="Submit search"
                            >
                                <Search size={20} />
                            </button>
                        </>
                    )}
                </div>

                {/* Search Suggestions Dropdown */}
                {showMobileSearch && suggestions.length > 0 && (
                    <div className="mobile-suggestions-container">
                        <ul className="mobile-suggestions-list">
                            {suggestions.map((item, index) => (
                                <li
                                    key={item.id || index}
                                    onClick={() => {
                                        setSearchQuery(item.name);
                                        setSuggestions([]);
                                        router.push(`/search-result?q=${encodeURIComponent(item.name)}`);
                                        setShowMobileSearch(false);
                                    }}
                                    className="mobile-suggestion-item"
                                >
                                    {/* <Search size={16} className="suggestion-icon" /> */}
                                    <img
                                        src={`https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${item.displayUrl}`}
                                        alt={item.name}
                                        className="suggestion-image"
                                    />
                                    <span className="suggestion-text">{item.name}</span>
                                </li>
                            ))}

                        </ul>
                    </div>
                )}
            </header>

            {!showSearchResults && (
                <>
                    <CartSidebar
                        isOpen={isCartOpen}
                        onClose={() => setIsCartOpen(false)}
                        cartItems={[]}
                        onUpdateQuantity={function (itemId: number, newQuantity: number): void {
                            throw new Error('Function not implemented.');
                        }}
                        onRemoveItem={function (itemId: number): void {
                            throw new Error('Function not implemented.');
                        }}
                    />

                    <LoginModal
                        isOpen={isLoginModalOpen}
                        onClose={() => setIsLoginModalOpen(false)}
                        onLoginSuccess={handleLoginSuccess}
                    />

                    {isMobile && (
                        <CustomBottomSheet
                            isOpen={isBottomSheetOpen}
                            onClose={handleBottomSheetClose}
                        />
                    )}
                </>
            )}
        </>
    );
};

export default ProductHeader;
