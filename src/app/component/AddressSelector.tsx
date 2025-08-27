//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useState, useRef } from 'react';
import { X, MapPin, Plus, Check, Navigation } from 'lucide-react';
import { getUserAddresses, setDefaultAddress, deleteAddress } from '@/app/services/api';
import { useRouter } from 'next/navigation';
import AddressFormModal from './AddressFormModal';
import Snackbar from './Common/Snackbar';

interface Address {
    id: number;
    fullName: string;
    phoneNumber: string;
    email: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    pin: string;
    landmark?: string | null;
    isDefault?: boolean;
}

interface AddressSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddressSelect: (address: Address) => void;
    currentAddress?: Address | null;
}

interface LocationData {
    address: string;
    lat: number;
    lng: number;
    placeId?: string;
    name?: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pin: string;
    country: string;
}

interface SnackbarState {
    isVisible: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
}

// Minimal Permission Modal Component
const LocationPermissionModal: React.FC<{
    isOpen: boolean;
    onAllow: () => void;
    onDeny: () => void;
    onClose: () => void;
    loading: boolean;
}> = ({ isOpen, onAllow, onDeny, onClose, loading }) => {
    if (!isOpen) return null;

    return (
        <div className="location-permission-overlay">
            <div className="location-permission-modal">
                <button
                    className="location-permission-close"
                    onClick={onClose}
                    disabled={loading}
                >
                    <X size={14} color="#666" />
                </button>

                {loading ? (
                    <div className="location-permission-loading">
                        <div className="location-permission-spinner"></div>
                        <span style={{ fontSize: '14px', color: '#666' }}>Getting location...</span>
                    </div>
                ) : (
                    <>
                        <div className="location-permission-icon">
                            <Navigation size={24} color="white" />
                        </div>

                        <h3 className="location-permission-title">
                            Use Location?
                        </h3>

                        <div className="location-permission-actions">
                            <button
                                className="location-permission-allow"
                                onClick={onAllow}
                            >
                                <Navigation size={14} />
                                Allow
                            </button>
                            <button
                                className="location-permission-deny"
                                onClick={onDeny}
                            >
                                Skip
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const AddressSelectionModal: React.FC<AddressSelectionModalProps> = ({
    isOpen,
    onClose,
    onAddressSelect,
    currentAddress
}) => {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectingAddressId, setSelectingAddressId] = useState<number | null>(null);
    const [locationLoading, setLocationLoading] = useState(false);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [prefilledData, setPrefilledData] = useState<any>(null);
    const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);
    const [showPermissionModal, setShowPermissionModal] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        isVisible: false,
        message: '',
        type: 'info'
    });

    const router = useRouter();
    const GOOGLE_MAPS_API_KEY = 'AIzaSyBbTWMfTCUxQBhDKQuIBwstszwYdtUpuG0';

    // Snackbar functions
    const showSnackbar = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        setSnackbar({
            isVisible: true,
            message,
            type
        });
    };

    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, isVisible: false }));
    };

    // Load Google Maps API
    useEffect(() => {
        const loadGoogleMaps = () => {
            if (window.google && window.google.maps) {
                setIsGoogleMapsLoaded(true);
                return;
            }

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
            script.async = true;
            script.defer = true;
            script.onload = () => {
                setIsGoogleMapsLoaded(true);
            };
            script.onerror = () => {
                console.error('Failed to load Google Maps API');
                showSnackbar('Failed to load maps. Please refresh and try again.', 'error');
            };
            document.head.appendChild(script);
        };

        if (isOpen) {
            loadGoogleMaps();
        }
    }, [isOpen]);

    const onAddNewAddress = () => {
        router.push('/account?section=address');
    };

    const fetchAddresses = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getUserAddresses();
            setAddresses(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error('Failed to fetch addresses:', err);
            setError('Failed to load addresses. Please try again.');
            setAddresses([]);
            showSnackbar('Failed to load addresses', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchAddresses();
        }
    }, [isOpen]);

    const handleAddressSelect = async (address: Address) => {
        try {
            setSelectingAddressId(address.id);

            await setDefaultAddress(address.id);

            setAddresses(addresses.map(addr => ({
                ...addr,
                isDefault: addr.id === address.id
            })));

            onAddressSelect({
                ...address,
                isDefault: true
            });

            showSnackbar('Address selected successfully', 'success');

        } catch (err: any) {
            console.error('Failed to select address:', err);
            showSnackbar('Failed to select address', 'error');
        } finally {
            setSelectingAddressId(null);
        }
    };
    const reverseGeocode = async (lat: number, lng: number): Promise<LocationData> => {
        return new Promise((resolve, reject) => {
            if (!window.google || !window.google.maps) {
                reject(new Error('Google Maps not loaded'));
                return;
            }

            const geocoder = new window.google.maps.Geocoder();
            const latlng = { lat, lng };

            geocoder.geocode({ location: latlng }, (results, status) => {
                if (status === 'OK' && results && results[0]) {
                    const result = results[0];
                    const components = result.address_components;

                    let streetNumber = '';
                    let route = '';
                    let locality = '';
                    let sublocality = '';
                    let sublocalityLevel1 = '';
                    let sublocalityLevel2 = '';
                    let sublocalityLevel3 = '';
                    let city = '';
                    let state = '';
                    let country = '';
                    let postalCode = '';

                    components.forEach((component: any) => {
                        const types = component.types;

                        if (types.includes('street_number')) {
                            streetNumber = component.long_name;
                        } else if (types.includes('route')) {
                            route = component.long_name;
                        } else if (types.includes('sublocality_level_3')) {
                            sublocalityLevel3 = component.long_name;
                        } else if (types.includes('sublocality_level_2')) {
                            sublocalityLevel2 = component.long_name;
                        } else if (types.includes('sublocality_level_1')) {
                            sublocalityLevel1 = component.long_name;
                        } else if (types.includes('sublocality')) {
                            sublocality = component.long_name;
                        } else if (types.includes('locality')) {
                            locality = component.long_name;
                        } else if (types.includes('administrative_area_level_3')) {
                            if (!city) city = component.long_name;
                        } else if (types.includes('administrative_area_level_2')) {
                            if (!city) city = component.long_name;
                        } else if (types.includes('administrative_area_level_1')) {
                            state = component.long_name;
                        } else if (types.includes('country')) {
                            country = component.long_name;
                        } else if (types.includes('postal_code')) {
                            postalCode = component.long_name;
                        }
                    });

                    // Build Address Line 1: Area + Sector (e.g., "Baraula Sector 49")
                    let addressLine1 = '';
                    const addressLine1Parts = [];

                    // Add area/village name (sublocalityLevel2 or sublocalityLevel3)
                    if (sublocalityLevel2) {
                        addressLine1Parts.push(sublocalityLevel2);
                    } else if (sublocalityLevel3) {
                        addressLine1Parts.push(sublocalityLevel3);
                    } else if (sublocality) {
                        addressLine1Parts.push(sublocality);
                    }

                    // Add sector (sublocalityLevel1)
                    if (sublocalityLevel1) {
                        addressLine1Parts.push(sublocalityLevel1);
                    }

                    // If we have both area and sector, combine them
                    if (addressLine1Parts.length > 0) {
                        addressLine1 = addressLine1Parts.join(' ');
                    } else if (route) {
                        // Fallback to route if no sublocality info
                        addressLine1 = streetNumber ? `${streetNumber} ${route}` : route;
                    } else {
                        // Last fallback - use a more generic but meaningful text
                        addressLine1 = locality || city || 'Near Current Location';
                    }

                    // Build Address Line 2: City + State (e.g., "Noida, Uttar Pradesh")
                    let addressLine2 = '';
                    const addressLine2Parts = [];

                    // Use locality as the primary city name
                    const finalCity = locality || city;
                    if (finalCity) {
                        addressLine2Parts.push(finalCity);
                    }

                    if (state) {
                        addressLine2Parts.push(state);
                    }

                    addressLine2 = addressLine2Parts.join(', ');

                    const locationData: LocationData = {
                        address: result.formatted_address,
                        lat,
                        lng,
                        placeId: result.place_id,
                        addressLine1: addressLine1,
                        addressLine2: addressLine2,
                        city: locality || city || '',
                        state: state,
                        pin: postalCode,
                        country: country || 'India'
                    };

                    console.log('Parsed location data:', locationData);
                    console.log('Address components:', components);
                    console.log('Address parts breakdown:', {
                        sublocalityLevel3,
                        sublocalityLevel2,
                        sublocalityLevel1,
                        locality,
                        city,
                        state
                    });

                    resolve(locationData);
                } else {
                    reject(new Error('Unable to get address from location'));
                }
            });
        });
    };

    const requestLocationAccess = () => {
        if (!navigator.geolocation) {
            showSnackbar('Location not supported by this browser', 'error');
            setShowPermissionModal(false);
            return;
        }

        if (!isGoogleMapsLoaded || !window.google || !window.google.maps) {
            showSnackbar('Maps not loaded yet. Please try again', 'warning');
            setShowPermissionModal(false);
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    const locationData = await reverseGeocode(latitude, longitude);

                    const prefilledFormData = {
                        fullName: '',
                        phoneNumber: '',
                        email: '',
                        addressLine1: locationData.addressLine1 || '',
                        addressLine2: locationData.addressLine2 || '',
                        pin: locationData.pin || '',
                        city: locationData.city || '',
                        state: locationData.state || '',
                        stateId: '',
                        cityId: '',
                        landmark: '',
                        addressType: 'Home',
                        isDefault: false,
                        _locationData: locationData
                    };

                    setPrefilledData(prefilledFormData);
                    setShowAddressForm(true);
                    setShowPermissionModal(false);
                    showSnackbar('Location detected successfully', 'success');

                } catch (error) {
                    console.error('Error getting location details:', error);
                    showSnackbar('Failed to get location details', 'error');
                    setShowPermissionModal(false);
                } finally {
                    setLocationLoading(false);
                }
            },
            (error) => {
                setLocationLoading(false);
                setShowPermissionModal(false);
                console.error('Geolocation error:', error);

                // Use snackbar instead of alert for all errors
                switch (error.code) {
                    case 1: // PERMISSION_DENIED
                        showSnackbar('Location access denied. Enable in browser settings', 'warning');
                        break;
                    case 2: // POSITION_UNAVAILABLE
                        showSnackbar('Location unavailable. Check device settings', 'error');
                        break;
                    case 3: // TIMEOUT
                        showSnackbar('Location request timed out', 'warning');
                        break;
                    default:
                        showSnackbar('Unable to get location', 'error');
                        break;
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 300000
            }
        );
    };

    const handleUseCurrentLocation = async () => {
        setShowPermissionModal(true);
    };

    const handlePermissionAllow = () => {
        requestLocationAccess();
    };

    const handlePermissionDeny = () => {
        setShowPermissionModal(false);
        onAddNewAddress();
    };

    const handlePermissionClose = () => {
        setShowPermissionModal(false);
        setLocationLoading(false);
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="address-modal-overlay">
                <div className="address-modal-content">
                    {/* Header */}
                    <div className="address-modal-header">
                        <h2 className="address-modal-title">Choose a delivery address</h2>
                        <button
                            className="address-modal-close"
                            onClick={onClose}
                            aria-label="Close address selection"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Current Location Option */}
                    <div
                        className={`address-current-location ${locationLoading ? 'loading' : ''}`}
                        onClick={!locationLoading ? handleUseCurrentLocation : undefined}
                        style={{
                            cursor: locationLoading ? 'not-allowed' : 'pointer',
                            opacity: locationLoading ? 0.7 : 1
                        }}
                    >
                        <div className="address-location-icon">
                            {locationLoading ? (
                                <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                            ) : (
                                <MapPin size={20} color="#007bff" />
                            )}
                        </div>
                        <span className="address-location-text">
                            {locationLoading ? 'Getting your location...' : 'Use your current location'}
                        </span>
                    </div>

                    {/* Address List */}
                    <div className="address-list-container">
                        {loading ? (
                            <div className="address-loading">Loading addresses...</div>
                        ) : error ? (
                            <div className="address-error">{error}</div>
                        ) : (
                            <>
                                {addresses.map((address) => (
                                    <div
                                        key={address.id}
                                        className={`address-item ${currentAddress?.id === address.id ? 'selected' : ''} ${selectingAddressId === address.id ? 'selecting' : ''}`}
                                        onClick={() => handleAddressSelect(address)}
                                    >
                                        <div className="address-item-content">
                                            <div className="address-item-header">
                                                <span className="address-name">{address.fullName}</span>
                                                <div className="address-badges">
                                                    {address.isDefault && (
                                                        <span className="address-default-badge">DEFAULT</span>
                                                    )}
                                                    {currentAddress?.id === address.id && (
                                                        <div className="address-selected-indicator">
                                                            <Check size={14} color="#007bff" />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="address-details">
                                                <div className="address-line">
                                                    {address.addressLine1}
                                                    {address.addressLine2 && `${address.addressLine2}`}
                                                </div>
                                                <div className="address-line">
                                                    {address.city} {address.state}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="address-item-action">
                                            {selectingAddressId === address.id ? (
                                                <div className="address-loading-spinner">
                                                    <div className="spinner"></div>
                                                </div>
                                            ) : (
                                                <div className="address-item-arrow">
                                                    <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                                                        <path d="M1 1L6 6L1 11" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>

                    {/* Add New Address Button */}
                    <div className="address-add-new">
                        <button
                            className="address-add-button"
                            onClick={onAddNewAddress}
                        >
                            <Plus size={20} />
                            Add new address
                        </button>
                    </div>
                </div>
            </div>

            {/* Minimal Location Permission Modal */}
            <LocationPermissionModal
                isOpen={showPermissionModal}
                onAllow={handlePermissionAllow}
                onDeny={handlePermissionDeny}
                onClose={handlePermissionClose}
                loading={locationLoading}
            />

            {/* Address Form Modal */}
            {showAddressForm && (
                <AddressFormModal
                    isOpen={showAddressForm}
                    onClose={() => {
                        setShowAddressForm(false);
                        setPrefilledData(null);
                    }}
                    onSave={() => {
                        setShowAddressForm(false);
                        setPrefilledData(null);
                        fetchAddresses();
                    }}
                    prefilledData={prefilledData}
                />
            )}

            {/* Snackbar */}
            <Snackbar
                message={snackbar.message}
                type={snackbar.type}
                isVisible={snackbar.isVisible}
                onClose={hideSnackbar}
                position="top-right"
                duration={4000}
            />
        </>
    );
};

export default AddressSelectionModal;
