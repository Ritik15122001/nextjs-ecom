//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation'; // Add this import for Next.js 13+ app router
// import { useRouter } from 'next/router'; // Use this for Next.js pages router
import { useLanguage } from '../context/LanguageContext';
import Link from 'next/link';
import CartSidebar from './Common/CartSideBar';
import CustomBottomSheet from './Common/CustomBottomSheet';
import LoginModal from './Common/LoginModal';
import SearchResults from './SearchResults'; // Import the SearchResults component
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
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Google Places API types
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

const Header: React.FC = () => {
  const router = useRouter(); // Add router hook
  const { isLoggedIn, setIsLoggedIn, userInfo, setUserInfo } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showSearch, setShowSearch] = React.useState(false);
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
  // const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  // const [userInfo, setUserInfo] = React.useState<{ phone?: string } | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isHeaderLoaded, setIsHeaderLoaded] = React.useState(false);
  console.log("suggetions-->", suggestions)

  // console.log('localStorage isLoggedin--->', localStorage.getItem('isLoggedIn'))
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    // Handler for scroll event
    const handleScroll = () => {
      // If scrolled down, hide the banner; otherwise show it
      setShowBanner(window.scrollY <= 5); // At the very top = show
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


  // Search functionality states
  const [showSearchResults, setShowSearchResults] = React.useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = React.useState('');
  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Map related refs
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [mapCenter, setMapCenter] = React.useState<{ lat: number; lng: number }>({ lat: 28.6139, lng: 77.2090 }); // Default to Delhi

  const GOOGLE_MAPS_API_KEY = 'AIzaSyBbTWMfTCUxQBhDKQuIBwstszwYdtUpuG0';
  const BOTTOM_SHEET_SHOWN_KEY = 'yournotebook_bottom_sheet_shown';

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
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

    // Mark header as loaded
    setIsHeaderLoaded(true);
  }, []);
  useEffect(() => {
    if (isHeaderLoaded && !selectedLocation) {
      setShowLocationBottomSheet(true);
    }
  }, [isHeaderLoaded, selectedLocation]);
  // Debounced search effect
  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300); // 300ms debounce

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [searchQuery]);

  // Add useEffect to manage body scroll when modal opens/closes
  useEffect(() => {
    if (showLocationBottomSheet) {
      // Disable body scroll when modal is open
      document.body.style.overflow = 'hidden';
      // For iOS Safari - prevent bounce scrolling
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      // Re-enable body scroll when modal is closed
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    // Cleanup function to ensure scroll is re-enabled if component unmounts
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [showLocationBottomSheet]);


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
  }, []);



  const debouncedSearch = useCallback(
    debounce(async (value: string) => {
      if (value.trim()) {
        const results = await searchSuggetions(value);
        console.log("resulet-->", results)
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
    debouncedSearch(value);
  };

  // Handle search submission (when user presses Enter or clicks search button)
  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    if (searchQuery.trim()) {
      // Navigate to search results page with query parameter
      router.push(`/search-result?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Handle search back navigation
  const handleSearchBack = () => {
    setShowSearchResults(false);
    setSearchQuery('');
    setDebouncedSearchQuery('');
    setShowSearch(false);
  };

  // Handle search query change from SearchResults component
  const handleSearchQueryChange = (newQuery: string) => {
    setSearchQuery(newQuery);
  };

  // Handle mobile search toggle
  const handleMobileSearchToggle = () => {
    setShowSearch(!showSearch);
    if (!showSearch) {
      // Focus on search input when opening
      setTimeout(() => {
        const searchInput = document.querySelector('.search-input') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }, 100);
    }
  };

  // Handle login success
  const handleLoginSuccess = (userData?: any) => {
    setIsLoggedIn(true);
    setUserInfo(userData || { phone: 'User logged in' });
    console.log('User logged in successfully', userData);
  };

  // Add this handler function
  const handleClearSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setDebouncedSearchQuery('');

    // Cancel any pending debounced search
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    // Focus back on input after clearing (optional)
    setTimeout(() => {
      const searchInput = document.querySelector('.search-input, .mobile-search-input') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }, 0);
  };

  // Handle account/profile click
  const handleAccountClick = () => {
    console.log("isLogin-->", isLoggedIn)
    if (isLoggedIn) {
      // Navigate to profile page using Next.js router
      router.push('/account');
    } else {
      // Open login modal if not logged in
      setIsLoginModalOpen(true);
    }
  };

  // Persist login state (optional)
  useEffect(() => {
    if (isLoggedIn && userInfo) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
    } else {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userInfo');
    }
  }, [isLoggedIn, userInfo]);

  // Logout function (you can call this when user wants to logout)
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserInfo(null);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userInfo');
    // Optionally redirect to home page
    router.push('/');
  };


  // Rest of your existing code remains the same...
  // Check if device is mobile and handle bottom sheet visibility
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





    // Initial check
    const mobileCheck = checkMobile();
    setIsMobile(mobileCheck);

    // Check if bottom sheet has been shown before
    const hasShownBottomSheet = localStorage.getItem(BOTTOM_SHEET_SHOWN_KEY);

    // Show bottom sheet only if:
    // 1. It's a mobile device
    // 2. It hasn't been shown before
    // 3. Not currently showing search results
    if (mobileCheck && !hasShownBottomSheet && !showSearchResults) {
      setIsBottomSheetOpen(true);
    }

    // Add resize listener
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [showSearchResults]);

  // Handle bottom sheet close
  const handleBottomSheetClose = () => {
    setIsBottomSheetOpen(false);
    // Mark as shown so it won't appear again
    localStorage.setItem(BOTTOM_SHEET_SHOWN_KEY, 'true');
  };

  // Load Google Maps API
  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsGoogleMapsLoaded(true);
        initializeGoogleServices();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        setIsGoogleMapsLoaded(true);
        initializeGoogleServices();
      };
      script.onerror = () => {
        console.error('Failed to load Google Maps API');
      };
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  // Initialize map when bottom sheet opens and Google Maps is loaded
  useEffect(() => {
    if (showLocationBottomSheet && isGoogleMapsLoaded && mapRef.current && !mapInstanceRef.current) {
      initializeMap();
    }
  }, [showLocationBottomSheet, isGoogleMapsLoaded]);

  // Update map when selected location changes
  useEffect(() => {
    if (selectedLocation && mapInstanceRef.current) {
      updateMapLocation(selectedLocation.lat, selectedLocation.lng);
    }
  }, [selectedLocation]);

  const initializeGoogleServices = () => {
    if (window.google && window.google.maps) {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();

      // Create a dummy map for PlacesService (required by Google)
      const dummyMap = new window.google.maps.Map(document.createElement('div'));
      placesService.current = new window.google.maps.places.PlacesService(dummyMap);
    }
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return;

    const center = selectedLocation
      ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
      : mapCenter;

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      zoom: 15,
      center: center,
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ]
    });

    // Add marker if location is selected
    if (selectedLocation) {
      addMarker(selectedLocation.lat, selectedLocation.lng);
    }

    // Add click listener to map
    mapInstanceRef.current.addListener('click', (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        reverseGeocode(lat, lng);
      }
    });
  };

  const updateMapLocation = (lat: number, lng: number) => {
    if (!mapInstanceRef.current) return;

    const newCenter = { lat, lng };
    mapInstanceRef.current.setCenter(newCenter);
    mapInstanceRef.current.setZoom(15);
    addMarker(lat, lng);
  };

  const addMarker = (lat: number, lng: number) => {
    if (!mapInstanceRef.current) return;

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.setMap(null);
    }

    // Add new marker
    markerRef.current = new window.google.maps.Marker({
      position: { lat, lng },
      map: mapInstanceRef.current,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: '#FF5722',
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 2
      }
    });
  };

  const handleLocationClick = () => {
    setShowLocationBottomSheet(true);
  };

  const closeLocationBottomSheet = () => {
    if (selectedLocation) {
      setShowLocationBottomSheet(false);
    } else {
      // Show warning that location is required
      const confirmClose = window.confirm('Location is required to use the app. Are you sure you want to close?');
      if (confirmClose) {
        setShowLocationBottomSheet(false);
      }
    }
  };

  const handleCategoryClick = (id: number) => {
    window.location.href = `/categories/${id}`;
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    if (!window.google || !window.google.maps) {
      alert('Google Maps not loaded yet. Please wait a moment and try again.');
      return;
    }

    setIsLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          await reverseGeocode(latitude, longitude);
          closeLocationBottomSheet(); // ✅ Close immediately after setting location
        } catch (error) {
          console.error('Error getting location details:', error);
          alert('Failed to get location details. Please try again.');
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (error) => {
        setIsLoadingLocation(false);
        console.error('Geolocation error:', error);

        let errorMessage = 'Unable to retrieve your location. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Please allow location access and try again.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            break;
        }
        // alert(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    return new Promise<void>((resolve, reject) => {
      if (!window.google || !window.google.maps) {
        reject(new Error('Google Maps not loaded'));
        return;
      }

      const geocoder = new window.google.maps.Geocoder();
      const latlng = { lat, lng };

      geocoder.geocode({ location: latlng }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const result = results[0];
          const locationData: LocationData = {
            address: result.formatted_address,
            lat,
            lng,
            placeId: result.place_id
          };

          setSelectedLocation(locationData);
          localStorage.setItem('selectedLocation', JSON.stringify(locationData));
          resolve();
        } else {
          reject(new Error('Geocoding failed: ' + status));
        }
      });
    });
  };

  const searchPlaces = (query: string) => {
    if (!autocompleteService.current || query.length < 2) {
      setLocationPredictions([]);
      return;
    }

    const request = {
      input: query,
      types: ['geocode', 'establishment'],
      componentRestrictions: { country: 'IN' }, // Restrict to India
    };

    autocompleteService.current.getPlacePredictions(request, (predictions, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
        setLocationPredictions(predictions.slice(0, 5)); // Limit to 5 results
      } else {
        setLocationPredictions([]);
      }
    });
  };

  const handleLocationSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setLocationSearchQuery(query);

    // Debounce the search
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchPlaces(query);
    }, 300);
  };

  const handlePlaceSelect = async (prediction: any) => {
    if (!placesService.current) return;

    placesService.current.getDetails(
      {
        placeId: prediction.place_id,
        fields: ['geometry', 'formatted_address', 'name']
      },
      (place: google.maps.places.PlaceResult | null) => {
        if (place && place.geometry && place.geometry.location) {
          const location: LocationData = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            address: place.formatted_address || prediction.description,
            name: place.name || prediction.structured_formatting.main_text
          };

          setSelectedLocation(location);
          setMapCenter({ lat: location.lat, lng: location.lng });
          setLocationSearchQuery('');
          setLocationPredictions([]);

          // Save to localStorage
          localStorage.setItem('selectedLocation', JSON.stringify(location));

          // Auto-close the location selector
          setTimeout(() => {
            setShowLocationBottomSheet(false);
          }, 500); // Small delay for better UX
        }
      }
    );
  };


  console.log("location-->", selectedLocation)

  const handleConfirmLocation = () => {
    if (selectedLocation) {
      closeLocationBottomSheet();
    }
  };

  // Get display address (shortened version)
  const getDisplayAddress = (address: string) => {
    if (address.length > 30) {
      return address.substring(0, 30) + '...';
    }
    return address;
  };

  // If showing search results, render ONLY SearchResults component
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
          <form
            onSubmit={handleSearchSubmit}
            className={`search-container ${showSearch ? 'mobile-search-active' : ''}`}
          >
            <input
              type="text"
              placeholder={t("searchPlaceholder")}
              className="search-input"
              value={searchQuery}
              onChange={handleSearchInputChange}
              aria-label="Search input"
            />

            {/* Cross icon to clear search */}
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="search-clear-btn"
                aria-label="Clear search"
              >
                <X size={16} color="#666" />
              </button>
            )}

            {/* Hidden submit button to ensure Enter key works on mobile */}
            <button type="submit" style={{ display: 'none' }} aria-hidden="true">
              Search
            </button>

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
                    <span className="suggestion-text">
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            )}

          </form>


          <div className="header-actions">
            <button
              className="mobile-search-btn"
              onClick={handleMobileSearchToggle}
              aria-label="Toggle search bar"
              title="Search"
            >
              {/* <Search size={20} aria-hidden="true" /> */}
            </button>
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
            <li className="nav-item" onClick={() => handleCategoryClick(17)}>Water Bottles</li> {/* override name */}
            <li className="nav-item" onClick={() => handleCategoryClick(7)}>{t("gifting")}</li>
          </ul>
        </nav>
      </header>

      {/* Mobile Header */}
      <header className="mobile-header">
        {/* Top Banner */}
        <div className={`mobile-top-banner ${showBanner ? 'show' : 'hide'}`}>
          <div className="mobile-banner-content">
            <img src="/logo.jpeg" alt="YourNoteBook" className="mobile-banner-logo" />
            <span className="mobile-banner-text">Best offers just for you in the YourNoteBook App!</span>
            <button
              className="mobile-get-app-btn"
              onClick={() => {
                try {
                  window.open('https://play.google.com/store/apps/details?id=in.yournotebook.your_notebook', '_blank');
                } catch (error) {
                  window.location.href = 'https://play.google.com/store/apps/details?id=in.yournotebook.your_notebook';
                }
              }}
            >
              GET APP
            </button>
          </div>
        </div>
        {/* Sticky Container */}
        <div className="mobile-sticky-container">
          {/* Location */}

          <div className={`mobile-location-section ${showBanner ? 'show' : 'hide'}`}>

            <div className="mobile-location-container" onClick={handleLocationClick}>
              <div className="mobile-location-icon">
                <MapPin size={24} color="#FF5722" />
              </div>
              <div className="mobile-location-text">
                {selectedLocation ? (
                  <>
                    <div className="mobile-location-title">{getDisplayAddress(selectedLocation.address)}</div>
                    <div className="mobile-location-subtitle">
                      <CheckCircle size={12} color="#4CAF50" style={{ display: 'inline', marginRight: '4px' }} />
                      Location set
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mobile-location-title">Add your location</div>
                    <div className="mobile-location-subtitle">To see items in your area</div>
                  </>
                )}
              </div>
              <div className="mobile-location-arrow">
                <ChevronDown size={16} color="#666" />
              </div>
            </div>
            <div
              className="mobile-profile-icon"
              onClick={handleAccountClick}
              style={{ cursor: 'pointer' }}
            >
              <User size={24} color="#666" />
            </div>
          </div>

          {/* Search */}
          <div className="mobile-search-section">
            <form
              onSubmit={handleSearchSubmit}
              className={`mobile-search-bar ${showSearch ? 'mobile-search-active' : ''}`}
            >
              <input
                type="text"
                placeholder={t("searchPlaceholder") || 'Search for "books"'}
                className="mobile-search-input"
                value={searchQuery}
                onChange={handleSearchInputChange}
                aria-label="Search input"
              />

              {/* Cross icon to clear search - Mobile */}
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="mobile-search-clear-btn"
                  aria-label="Clear search"
                >
                  <X size={16} color="#666" />
                </button>
              )}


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
                      <span className="suggestion-text">
                        {item.name.length > 100 ? item.name.slice(0, 120) + '...' : item.name}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

            </form>
          </div>

        </div>
      </header>

      {/* Only show these components when NOT showing search results */}
      {!showSearchResults && (
        <>
          {/* Location Bottom Sheet */}
          {showLocationBottomSheet && (
            <div
              className={`location-overlay ${isMobile ? 'location-overlay-mobile' : 'location-overlay-desktop'}`}
              onClick={selectedLocation ? closeLocationBottomSheet : undefined}
            >
              <div
                className={`${isMobile ? 'location-bottom-sheet' : 'location-modal'}`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button - only show if location is selected */}
                {selectedLocation && (
                  <button
                    className="location-close-btn"
                    onClick={closeLocationBottomSheet}
                    aria-label="Close location selector"
                  >
                    <X size={24} color="#666" />
                  </button>
                )}

                {/* Header */}
                <div className="location-sheet-header">
                  <h2 className="location-sheet-title">
                    {selectedLocation ? 'Change Your Location' : 'Select Your Location'}
                    {!selectedLocation && <span className="required-indicator"> *</span>}
                  </h2>
                  {!selectedLocation && (
                    <p className="location-subtitle">Please select your location to continue</p>
                  )}
                </div>

                {/* Current Location Display */}
                {selectedLocation && (
                  <div className="current-location-display">
                    <MapPin size={16} color="#22c55e" />
                    <span className="current-location-text">{selectedLocation.address}</span>
                  </div>
                )}

                {/* Use My Current Location Button */}
                <button
                  className="location-share-btn"
                  onClick={handleShareLocation}
                  disabled={isLoadingLocation || !isGoogleMapsLoaded}
                >
                  {isLoadingLocation ? (
                    <Loader2 size={20} color="white" className="animate-spin" />
                  ) : (
                    <Navigation size={20} color="white" />
                  )}
                  <span>{isLoadingLocation ? 'Getting location...' : 'Use My Current Location'}</span>
                </button>

                {/* Divider */}
                <div className="location-divider">
                  <span className="location-divider-text">or</span>
                </div>

                {/* Search Input */}
                <div className="location-search-container">
                  <input
                    type="text"
                    placeholder="Search for an area or address"
                    className="location-search-input"
                    value={locationSearchQuery}
                    onChange={handleLocationSearchChange}
                    disabled={!isGoogleMapsLoaded}
                  />
                  <Search size={20} className="location-search-icon" />
                </div>

                {/* Search Results */}
                {locationPredictions.length > 0 && (
                  <div className="location-predictions">
                    {locationPredictions.map((prediction) => (
                      <div
                        key={prediction.place_id}
                        className="location-prediction-item"
                        onClick={() => handlePlaceSelect(prediction)}
                      >
                        <MapPin size={16} color="#666" className="prediction-icon" />
                        <div className="prediction-text">
                          <div className="prediction-main">{prediction.structured_formatting.main_text}</div>
                          <div className="prediction-secondary">{prediction.structured_formatting.secondary_text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Login Section */}
                <div className="location-login-section">
                  <span className="location-login-text">
                    <span className="location-login-link">Login</span> to see your saved addresses
                  </span>
                </div>
              </div>
            </div>
          )}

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

          {/* Custom Bottom Sheet - Only show on mobile and only once */}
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

export default Header;