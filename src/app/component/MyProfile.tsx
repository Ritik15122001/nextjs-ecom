import React, { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Bell, Loader2, Edit, Save, X } from 'lucide-react';
import ProductHeader from './ProductHeader';
import Footer from './Footer';

interface UserProfile {
    firstName: string;
    middleName: string | null;
    lastName: string;
    userName: string;
    email: string;
    dob: string;
    gender: string;
    userType: string;
    schoolName: string;
    countryId: number;
    stateId: number;
    cityId: number;
    pin: string;
    profilePictureUrl: string;
}

interface FieldErrors {
    firstName?: string;
    lastName?: string;
    userName?: string;
    email?: string;
    dob?: string;
    gender?: string;
    userType?: string;
    schoolName?: string;
    pin?: string;
}

interface MyProfileProps {
    userProfile: UserProfile;
    onBack: () => void;
    onSaveProfile: (profile: UserProfile) => Promise<void>;
    isSaving: boolean;
}

const MyProfile: React.FC<MyProfileProps> = ({ userProfile, onBack, onSaveProfile, isSaving }) => {
    const [editableProfile, setEditableProfile] = useState<UserProfile>(userProfile);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [errors, setErrors] = useState<FieldErrors>({});

    // Sync editableProfile when userProfile prop changes
    useEffect(() => {
        setEditableProfile(userProfile);
    }, [userProfile]);

    useEffect(() => {
        if (!isEditing) {
            setErrors({});
        }
    }, [isEditing]);

    const validateField = (name: keyof FieldErrors, value: string) => {
        let error = '';
        if (!value.trim()) {
            error = 'This field is required';
        } else {
            switch (name) {
                case 'email':
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                        error = 'Please enter a valid email address';
                    }
                    break;
                case 'userName':
                    if (!/^\d{10}$/.test(value)) {
                        error = 'Phone number must be 10 digits';
                    }
                    break;
                case 'pin':
                    if (!/^\d{6}$/.test(value)) {
                        error = 'PIN code must be 6 digits';
                    }
                    break;
                case 'dob':
                    const dobDate = new Date(value);
                    const today = new Date();
                    if (dobDate >= today) {
                        error = 'Date of birth must be in the past';
                    }
                    break;
            }
        }
        return error;
    };

    const validateForm = (): boolean => {
        const newErrors: FieldErrors = {
            firstName: validateField('firstName', editableProfile.firstName),
            lastName: validateField('lastName', editableProfile.lastName),
            userName: validateField('userName', editableProfile.userName),
            email: validateField('email', editableProfile.email),
            dob: validateField('dob', editableProfile.dob),
            gender: validateField('gender', editableProfile.gender),
            userType: validateField('userType', editableProfile.userType),
            schoolName: validateField('schoolName', editableProfile.schoolName),
            pin: validateField('pin', editableProfile.pin),
        };
        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error);
    };

    const handleFieldChange = (field: keyof UserProfile, value: string) => {
        setEditableProfile(prev => ({ ...prev, [field]: value }));
        if (isEditing) {
            setErrors(prev => ({ ...prev, [field]: validateField(field as keyof FieldErrors, value) }));
        }
    };

    const formatDateForInput = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toISOString().split('T')[0];
        } catch {
            return '';
        }
    };

    const formatDateForDisplay = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-GB');
        } catch {
            return dateString;
        }
    };

    const handleEditProfile = () => {
        setIsEditing(true);
        setEditableProfile(userProfile);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditableProfile(userProfile);
        setErrors({});
    };

    const handleSaveProfile = async () => {
        if (validateForm()) {
            try {
                await onSaveProfile(editableProfile);
                setIsEditing(false);
                window.location.href = '/account';
            } catch (error) {
                console.error('Error saving profile:', error);
            }
        }
    };

    if (isSaving) {
        // Show full-page saving overlay with spinner
        return (
            <>
                <ProductHeader />
                <div
                    style={{
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        backgroundColor: 'rgba(255,255,255,0.8)',
                    }}
                >
                    <Loader2 className="animate-spin" size={60} />
                    <p style={{ marginTop: 15 }}>Saving profile...</p>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <ProductHeader />
            <div className="profile-form-container">
                {/* Header */}
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={onBack}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">My Profile</h1>
                </div>

                {/* Main Content */}
                <main className="profile-form-main-content">
                    {/* Page Title */}
                    <div className="profile-form-title-section">
                        <h1 className="profile-form-page-title">My Profile</h1>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <p className="profile-form-page-subtitle">It is a long established fact that a reader</p>
                            {!isEditing && (
                                <button className="profile-form-edit-icon" onClick={handleEditProfile}>
                                    <Edit size={20} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="profile-form-content">
                        {/* First Name */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">First Name*</label>
                            <input
                                type="text"
                                value={editableProfile.firstName}
                                onChange={(e) => handleFieldChange('firstName', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter your first name"
                            />
                            {errors.firstName && <span className="profile-form-error">{errors.firstName}</span>}
                        </div>

                        {/* Middle Name */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Middle Name</label>
                            <input
                                type="text"
                                value={editableProfile.middleName || ''}
                                onChange={(e) => handleFieldChange('middleName', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter your middle name"
                            />
                        </div>

                        {/* Last Name */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Last Name*</label>
                            <input
                                type="text"
                                value={editableProfile.lastName}
                                onChange={(e) => handleFieldChange('lastName', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter your last name"
                            />
                            {errors.lastName && <span className="profile-form-error">{errors.lastName}</span>}
                        </div>

                        {/* DOB */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">DOB*</label>
                            {isEditing ? (
                                <input
                                    type="date"
                                    value={formatDateForInput(editableProfile.dob)}
                                    onChange={(e) => handleFieldChange('dob', e.target.value)}
                                    className="profile-form-input"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={formatDateForDisplay(editableProfile.dob)}
                                    readOnly
                                    className="profile-form-input profile-form-readonly"
                                />
                            )}
                            {errors.dob && <span className="profile-form-error">{errors.dob}</span>}
                        </div>

                        {/* Gender */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Gender*</label>
                            {isEditing ? (
                                <select
                                    value={editableProfile.gender}
                                    onChange={(e) => handleFieldChange('gender', e.target.value)}
                                    className="profile-form-input"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={editableProfile.gender}
                                    readOnly
                                    className="profile-form-input profile-form-readonly"
                                />
                            )}
                            {errors.gender && <span className="profile-form-error">{errors.gender}</span>}
                        </div>

                        {/* Email */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Email*</label>
                            <input
                                type="email"
                                value={editableProfile.email}
                                onChange={(e) => handleFieldChange('email', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter your email"
                            />
                            {errors.email && <span className="profile-form-error">{errors.email}</span>}
                        </div>

                        {/* Phone Number */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Phone Number*</label>
                            <input
                                type="tel"
                                value={editableProfile.userName}
                                onChange={(e) => handleFieldChange('userName', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter your phone number"
                                maxLength={10}
                            />
                            {errors.userName && <span className="profile-form-error">{errors.userName}</span>}
                        </div>

                        {/* Education Details */}
                        <div className="profile-form-section-header">
                            <h2 className="profile-form-section-title">Education Details</h2>
                        </div>

                        <div className="profile-form-field full-width">
                            <label className="profile-form-label-simple">Who are you?*</label>
                            {isEditing ? (
                                <select
                                    value={editableProfile.userType}
                                    onChange={(e) => handleFieldChange('userType', e.target.value)}
                                    className="profile-form-input"
                                >
                                    <option value="">Select User Type</option>
                                    <option value="Student">Student</option>
                                    <option value="College Student">College Student</option>
                                    <option value="Professional">Professional</option>
                                    <option value="Teacher">Teacher</option>
                                    <option value="Other">Other</option>
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={editableProfile.userType}
                                    readOnly
                                    className="profile-form-input profile-form-readonly"
                                />
                            )}
                            {errors.userType && <span className="profile-form-error">{errors.userType}</span>}
                        </div>

                        <div className="profile-form-field full-width">
                            <input
                                type="text"
                                value={editableProfile.schoolName}
                                onChange={(e) => handleFieldChange('schoolName', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter Your School/College Name*"
                            />
                            {errors.schoolName && <span className="profile-form-error">{errors.schoolName}</span>}
                        </div>

                        {/* Location Details (read-only) */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">Country</label>
                            <input
                                type="text"
                                value="India"
                                readOnly
                                className="profile-form-input profile-form-readonly"
                            />
                        </div>
                        <div className="profile-form-field">
                            <label className="profile-form-label">State</label>
                            <input
                                type="text"
                                value="Bihar"
                                readOnly
                                className="profile-form-input profile-form-readonly"
                            />
                        </div>
                        <div className="profile-form-field">
                            <label className="profile-form-label">City / District</label>
                            <input
                                type="text"
                                value="Angul"
                                readOnly
                                className="profile-form-input profile-form-readonly"
                            />
                        </div>

                        {/* PIN Code */}
                        <div className="profile-form-field">
                            <label className="profile-form-label">ZIP Code*</label>
                            <input
                                type="text"
                                value={editableProfile.pin}
                                onChange={(e) => handleFieldChange('pin', e.target.value)}
                                readOnly={!isEditing}
                                className={`profile-form-input ${!isEditing ? 'profile-form-readonly' : ''}`}
                                placeholder="Enter Your ZIP Code"
                                maxLength={6}
                            />
                            {errors.pin && <span className="profile-form-error">{errors.pin}</span>}
                        </div>

                        {/* Action Buttons */}
                        {isEditing && (
                            <div className="profile-form-action-buttons">
                                <button className="profile-form-cancel-btn" onClick={handleCancelEdit}>
                                    <X size={18} />
                                    <span>Cancel</span>
                                </button>
                                <button className="profile-form-save-btn" onClick={handleSaveProfile} disabled={isSaving}>
                                    {isSaving ? <Loader2 className="profile-form-spin" size={18} /> : <Save size={18} />}
                                    <span>{isSaving ? 'Saving...' : 'Save'}</span>
                                </button>
                            </div>
                        )}

                        {/* Confirm Details Button */}
                        {!isEditing && (
                            <button className="profile-form-confirm-btn" onClick={handleSaveProfile}>
                                Confirm Details
                            </button>
                        )}
                    </div>
                </main>
            </div>
            <Footer />
        </>
    );
};

export default MyProfile;
