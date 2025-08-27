// @ts-nocheck
import React, { useEffect, useState, useRef } from 'react';
import { createAddress, updateAddress, getLookupData, LookupData } from '../services/api';
import { X, Loader2, ChevronDown } from 'lucide-react';

const defaultForm = {
    fullName: '',
    phoneNumber: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    pin: '',
    stateId: '',
    cityId: '',
    landmark: '',
    addressType: 'Home',
    isDefault: false,
};

const defaultErrors = {
    fullName: '',
    phoneNumber: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    pin: '',
    stateId: '',
    cityId: '',
};

interface LookupValue {
    id: number;
    name: string;
}

interface LookupResponse {
    status: string;
    result: Array<{
        key: string;
        values: LookupValue[];
    }>;
}

interface AddressFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    editingAddress?: any;
    prefilledData?: any;
}

// Updated utility function to get user data from localStorage
const getUserDataFromStorage = () => {
    try {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Error parsing userData from localStorage:', error);
        return null;
    }
};

// Updated function to merge user data with form data based on your actual userData structure
const getFormDataWithUserInfo = (baseData = defaultForm) => {
    const userData = getUserDataFromStorage();

    if (!userData) return baseData;

    // Construct full name from firstName, middleName, lastName
    let fullName = '';
    if (userData.firstName) {
        fullName = userData.firstName.trim();

        // Add middle name if it exists and is not just spaces
        if (userData.middleName && userData.middleName.trim()) {
            fullName += ` ${userData.middleName.trim()}`;
        }

        // Add last name if it exists
        if (userData.lastName) {
            fullName += ` ${userData.lastName.trim()}`;
        }
    }

    return {
        ...baseData,
        // Auto-fill personal info from userData, but allow baseData to override
        fullName: baseData.fullName || fullName || '',
        email: baseData.email || userData.email || '',
        phoneNumber: baseData.phoneNumber || userData.userName || '', // userName appears to be the phone number
        pin: baseData.pin || userData.pin || '', // Also auto-fill PIN if available
    };
};

const AddressFormModal: React.FC<AddressFormModalProps> = ({
    isOpen,
    onClose,
    onSave,
    editingAddress,
    prefilledData,
}) => {
    const [formData, setFormData] = useState(() => getFormDataWithUserInfo());
    const [errors, setErrors] = useState(defaultErrors);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [lookupData, setLookupData] = useState<LookupData>({
        states: [],
        cities: [],
        countries: []
    });
    const [lookupLoading, setLookupLoading] = useState(true);

    const [stateQuery, setStateQuery] = useState('');
    const [cityQuery, setCityQuery] = useState('');
    const [showStateDropdown, setShowStateDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [selectedStateName, setSelectedStateName] = useState('');
    const [selectedCityName, setSelectedCityName] = useState('');

    const stateRef = useRef<HTMLDivElement>(null);
    const cityRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchLookupData = async () => {
            try {
                setLookupLoading(true);
                const data = await getLookupData();
                setLookupData(data);
            } catch (err) {
                console.error('Error fetching lookup data:', err);
                setError('Failed to load location data. Please try again.');
            } finally {
                setLookupLoading(false);
            }
        };

        if (isOpen) {
            fetchLookupData();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (stateRef.current && !stateRef.current.contains(event.target as Node)) {
                setShowStateDropdown(false);
            }
            if (cityRef.current && !cityRef.current.contains(event.target as Node)) {
                setShowCityDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        if (editingAddress) {
            // When editing, use address data as-is (don't auto-fill personal info)
            setFormData({
                ...editingAddress,
                stateId: editingAddress.stateId?.toString() || '',
                cityId: editingAddress.cityId?.toString() || '',
            });

            if (editingAddress.stateId) {
                const state = lookupData.states.find(s => s.id === Number(editingAddress.stateId));
                if (state) {
                    setSelectedStateName(state.name);
                    setStateQuery(state.name);
                }
            }

            if (editingAddress.cityId) {
                const city = lookupData.cities.find(c => c.id === Number(editingAddress.cityId));
                if (city) {
                    setSelectedCityName(city.name);
                    setCityQuery(city.name);
                }
            }
        } else if (prefilledData) {
            // Merge prefilled data with user data
            const mergedData = getFormDataWithUserInfo(prefilledData);
            setFormData(mergedData);

            // Try to match state and city names with lookup data
            const locationData = prefilledData._locationData;
            if (locationData && lookupData.states.length > 0) {
                // Find matching state
                const matchingState = lookupData.states.find(state =>
                    state.name.toLowerCase().includes(locationData.state.toLowerCase()) ||
                    locationData.state.toLowerCase().includes(state.name.toLowerCase())
                );

                if (matchingState) {
                    setFormData(prev => ({ ...prev, stateId: matchingState.id.toString() }));
                    setSelectedStateName(matchingState.name);
                    setStateQuery(matchingState.name);
                } else {
                    setStateQuery(locationData.state);
                }

                // Find matching city
                const matchingCity = lookupData.cities.find(city =>
                    city.name.toLowerCase().includes(locationData.city.toLowerCase()) ||
                    locationData.city.toLowerCase().includes(city.name.toLowerCase())
                );

                if (matchingCity) {
                    setFormData(prev => ({ ...prev, cityId: matchingCity.id.toString() }));
                    setSelectedCityName(matchingCity.name);
                    setCityQuery(matchingCity.name);
                } else {
                    setCityQuery(locationData.city);
                }
            }
        } else {
            // New address with auto-fill from userData
            const initialData = getFormDataWithUserInfo();
            setFormData(initialData);

            // Auto-fill state and city if available in userData
            const userData = getUserDataFromStorage();
            if (userData && lookupData.states.length > 0) {
                // Auto-fill state if stateId exists in userData
                if (userData.stateId) {
                    const matchingState = lookupData.states.find(state => state.id === userData.stateId);
                    if (matchingState) {
                        setFormData(prev => ({ ...prev, stateId: matchingState.id.toString() }));
                        setSelectedStateName(matchingState.name);
                        setStateQuery(matchingState.name);
                    }
                }

                // Auto-fill city if cityId exists in userData
                if (userData.cityId) {
                    const matchingCity = lookupData.cities.find(city => city.id === userData.cityId);
                    if (matchingCity) {
                        setFormData(prev => ({ ...prev, cityId: matchingCity.id.toString() }));
                        setSelectedCityName(matchingCity.name);
                        setCityQuery(matchingCity.name);
                    }
                }
            } else {
                setStateQuery('');
                setCityQuery('');
                setSelectedStateName('');
                setSelectedCityName('');
            }
        }

        setErrors(defaultErrors);
        setError(null);
    }, [editingAddress, prefilledData, lookupData, isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    const filteredStates = lookupData.states.filter(state =>
        state.name.toLowerCase().includes(stateQuery.toLowerCase())
    );

    const filteredCities = lookupData.cities.filter(city =>
        city.name.toLowerCase().includes(cityQuery.toLowerCase())
    );

    const validateField = (field: string, value: string | boolean): string => {
        switch (field) {
            case 'fullName':
                if (!value || (value as string).trim().length < 2) {
                    return 'Full name must be at least 2 characters long';
                }
                if (!/^[a-zA-Z\s]+$/.test(value as string)) {
                    return 'Full name should only contain letters and spaces';
                }
                break;

            case 'phoneNumber':
                if (!value || (value as string).trim() === '') {
                    return 'Phone number is required';
                }
                if (!/^\d{10}$/.test((value as string).replace(/\s/g, ''))) {
                    return 'Phone number must be exactly 10 digits';
                }
                break;

            case 'email':
                if (value && (value as string).trim() !== '') {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value as string)) {
                        return 'Please enter a valid email address';
                    }
                }
                break;

            case 'addressLine1':
                if (!value || (value as string).trim().length < 5) {
                    return 'Address line 1 must be at least 5 characters long';
                }
                break;

            case 'addressLine2':
                if (!value || (value as string).trim().length < 5) {
                    return 'Address line 2 must be at least 5 characters long';
                }
                break;

            case 'pin':
                if (!value || (value as string).trim() === '') {
                    return 'PIN code is required';
                }
                if (!/^\d{6}$/.test(value as string)) {
                    return 'PIN code must be exactly 6 digits';
                }
                break;

            case 'stateId':
                if (!value || (value as string).trim() === '') {
                    return 'Please select a state';
                }
                break;

            case 'cityId':
                if (!value || (value as string).trim() === '') {
                    return 'Please select a city';
                }
                break;

            default:
                break;
        }
        return '';
    };

    const validateForm = (): boolean => {
        const newErrors = { ...defaultErrors };
        let isValid = true;

        Object.keys(defaultErrors).forEach(field => {
            const error = validateField(field, formData[field as keyof typeof formData]);
            if (error) {
                newErrors[field as keyof typeof newErrors] = error;
                isValid = false;
            }
        });

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        const payload = {
            ...formData,
            stateId: Number(formData.stateId),
            cityId: Number(formData.cityId),
        };

        try {
            if (editingAddress) {
                await updateAddress(editingAddress.id, payload);
            } else {
                await createAddress(payload);
            }
            onSave();
            onClose();
        } catch (err: any) {
            console.error('Failed to save address:', err);
            setError(err.message || 'Failed to save address. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        if (errors[field as keyof typeof errors]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleBlur = (field: string) => {
        const error = validateField(field, formData[field as keyof typeof formData]);
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    const handleStateSelect = (state: LookupValue) => {
        setFormData(prev => ({ ...prev, stateId: state.id.toString() }));
        setStateQuery(state.name);
        setSelectedStateName(state.name);
        setShowStateDropdown(false);

        setFormData(prev => ({ ...prev, cityId: '' }));
        setCityQuery('');
        setSelectedCityName('');

        if (errors.stateId) {
            setErrors(prev => ({ ...prev, stateId: '' }));
        }
    };

    const handleCitySelect = (city: LookupValue) => {
        setFormData(prev => ({ ...prev, cityId: city.id.toString() }));
        setCityQuery(city.name);
        setSelectedCityName(city.name);
        setShowCityDropdown(false);

        if (errors.cityId) {
            setErrors(prev => ({ ...prev, cityId: '' }));
        }
    };

    const handleStateInputChange = (value: string) => {
        setStateQuery(value);
        setShowStateDropdown(true);

        if (value !== selectedStateName) {
            setFormData(prev => ({ ...prev, stateId: '' }));
            setSelectedStateName('');
        }
    };

    const handleCityInputChange = (value: string) => {
        setCityQuery(value);
        setShowCityDropdown(true);

        if (value !== selectedCityName) {
            setFormData(prev => ({ ...prev, cityId: '' }));
            setSelectedCityName('');
        }
    };

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (lookupLoading) {
        return (
            <div className="address-modal-overlay address-form-modal" onClick={handleOverlayClick}>
                <div className="address-modal">
                    <div className="address-modal-header">
                        <h3>Loading...</h3>
                        <button
                            onClick={onClose}
                            className="address-modal-close-btn"
                            type="button"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                        <Loader2 className="spin" size={24} />
                        <p>Loading location data...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="address-modal-overlay address-form-modal" onClick={handleOverlayClick}>
            <div className="address-modal">
                <div className="address-modal-header">
                    <h3>{editingAddress ? 'Edit' : prefilledData ? 'Add Address from Location' : 'Add New'} Address</h3>
                    <button
                        onClick={onClose}
                        className="address-modal-close-btn"
                        disabled={loading}
                        type="button"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="address-form">
                    {error && <div className="address-error">{error}</div>}

                    <div>
                        <label>Full Name *</label>
                        <input
                            type="text"
                            required
                            value={formData.fullName}
                            onChange={e => handleInputChange('fullName', e.target.value)}
                            onBlur={() => handleBlur('fullName')}
                            placeholder="Enter full name"
                            disabled={loading}
                            className={errors.fullName ? 'error' : ''}
                        />
                        {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                    </div>

                    <div>
                        <label>Phone Number *</label>
                        <input
                            type="tel"
                            required
                            value={formData.phoneNumber}
                            onChange={e => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                                handleInputChange('phoneNumber', value);
                            }}
                            onBlur={() => handleBlur('phoneNumber')}
                            placeholder="Enter 10-digit phone number"
                            disabled={loading}
                            className={errors.phoneNumber ? 'error' : ''}
                        />
                        {errors.phoneNumber && <span className="field-error">{errors.phoneNumber}</span>}
                    </div>

                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={e => handleInputChange('email', e.target.value)}
                            onBlur={() => handleBlur('email')}
                            placeholder="Enter email"
                            disabled={loading}
                            className={errors.email ? 'error' : ''}
                        />
                        {errors.email && <span className="field-error">{errors.email}</span>}
                    </div>

                    <div>
                        <label>Address Line 1 *</label>
                        <input
                            type="text"
                            required
                            value={formData.addressLine1}
                            onChange={e => handleInputChange('addressLine1', e.target.value)}
                            onBlur={() => handleBlur('addressLine1')}
                            placeholder="House/Flat No., Building Name"
                            disabled={loading}
                            className={errors.addressLine1 ? 'error' : ''}
                        />
                        {errors.addressLine1 && <span className="field-error">{errors.addressLine1}</span>}
                    </div>

                    <div>
                        <label>Address Line 2 *</label>
                        <input
                            type="text"
                            required
                            value={formData.addressLine2}
                            onChange={e => handleInputChange('addressLine2', e.target.value)}
                            onBlur={() => handleBlur('addressLine2')}
                            placeholder="Street, Area, Locality"
                            disabled={loading}
                            className={errors.addressLine2 ? 'error' : ''}
                        />
                        {errors.addressLine2 && <span className="field-error">{errors.addressLine2}</span>}
                    </div>

                    <div className="form-grid">
                        <div>
                            <label>State *</label>
                            <div className="autocomplete-container" ref={stateRef}>
                                <div className="autocomplete-input-wrapper">
                                    <input
                                        type="text"
                                        required
                                        value={stateQuery}
                                        onChange={e => handleStateInputChange(e.target.value)}
                                        onFocus={() => setShowStateDropdown(true)}
                                        onBlur={() => handleBlur('stateId')}
                                        placeholder="Type to search state..."
                                        disabled={loading}
                                        className={errors.stateId ? 'autocomplete-input error' : 'autocomplete-input'}
                                    />
                                </div>
                                {showStateDropdown && (
                                    <div className="autocomplete-dropdown">
                                        {filteredStates.length > 0 ? (
                                            filteredStates.map(state => (
                                                <div
                                                    key={state.id}
                                                    className={`autocomplete-option ${formData.stateId === state.id.toString() ? 'selected' : ''}`}
                                                    onClick={() => handleStateSelect(state)}
                                                >
                                                    {state.name}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="autocomplete-no-results">
                                                No states found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            {errors.stateId && <span className="field-error">{errors.stateId}</span>}
                        </div>

                        <div>
                            <label>City *</label>
                            <div className="autocomplete-container" ref={cityRef}>
                                <div className="autocomplete-input-wrapper">
                                    <input
                                        type="text"
                                        required
                                        value={cityQuery}
                                        onChange={e => handleCityInputChange(e.target.value)}
                                        onFocus={() => setShowCityDropdown(true)}
                                        onBlur={() => handleBlur('cityId')}
                                        placeholder="Type to search city..."
                                        disabled={loading}
                                        className={errors.cityId ? 'autocomplete-input error' : 'autocomplete-input'}
                                    />
                                </div>
                                {showCityDropdown && (
                                    <div className="autocomplete-dropdown">
                                        {filteredCities.length > 0 ? (
                                            filteredCities.map(city => (
                                                <div
                                                    key={city.id}
                                                    className={`autocomplete-option ${formData.cityId === city.id.toString() ? 'selected' : ''}`}
                                                    onClick={() => handleCitySelect(city)}
                                                >
                                                    {city.name}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="autocomplete-no-results">
                                                No cities found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            {errors.cityId && <span className="field-error">{errors.cityId}</span>}
                        </div>
                    </div>

                    <div>
                        <label>PIN Code *</label>
                        <input
                            type="text"
                            required
                            value={formData.pin}
                            onChange={e => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                handleInputChange('pin', value);
                            }}
                            onBlur={() => handleBlur('pin')}
                            placeholder="Enter 6-digit PIN code"
                            disabled={loading}
                            className={errors.pin ? 'error' : ''}
                        />
                        {errors.pin && <span className="field-error">{errors.pin}</span>}
                    </div>

                    <div>
                        <label>Landmark</label>
                        <input
                            type="text"
                            value={formData.landmark}
                            onChange={e => handleInputChange('landmark', e.target.value)}
                            placeholder="Nearby landmark"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label>Address Type</label>
                        <select
                            value={formData.addressType}
                            onChange={e => handleInputChange('addressType', e.target.value)}
                            disabled={loading}
                        >
                            <option value="Home">Home</option>
                            <option value="Office">Office</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    

                    {/* <div className="address-form-checkbox">
                        <label htmlFor="isDefault" className="checkbox-container">
                            <input
                                type="checkbox"
                                id="isDefault"
                                checked={formData.isDefault}
                                onChange={e => handleInputChange('isDefault', e.target.checked)}
                                disabled={loading}
                            />
                            <span className="checkmark"></span>
                            <span className="checkbox-text">Make this my default delivery address</span>
                        </label>
                    </div> */}


                    <div className="address-form-buttons">
                        <button
                            type="submit"
                            className={`address-btn-primary ${loading ? 'address-btn-disabled' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="spin" size={16} />
                                    {editingAddress ? 'Updating...' : 'Adding...'}
                                </>
                            ) : editingAddress ? (
                                'Update Address'
                            ) : (
                                'Add Address'
                            )}
                        </button>
                        <button
                            type="button"
                            className="address-btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddressFormModal;
