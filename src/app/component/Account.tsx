//@ts-nocheck
import React, { useState, useEffect } from 'react';
import {
    User,
    ShoppingBag,
    MapPin,
    Info,
    HelpCircle,
    MessageCircle,
    LogOut,
    Camera,
    Edit2,
    ArrowRight,
    Calendar,
    Star,
    ArrowLeft,
    Loader2,
    AlertCircle
} from 'lucide-react';
import { getUserProfile } from '../services/api';
import MyOrders from './MyOrders';
import MyAddress from './MyAddress';
import About from './About';
import HelpSupport from './HelpSupport';
import FAQs from './FAQs';
import { useRouter } from 'next/navigation';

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

interface AccountPageProps {
    onBack?: () => void;
    activeSection?: string;
    setActiveSection?: (section: string) => void;
}

interface LogoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    isLoggingOut?: boolean;
}

// Logout Confirmation Modal Component
const LogoutModal: React.FC<LogoutModalProps> = ({ isOpen, onClose, onConfirm, isLoggingOut = false }) => {
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isLoggingOut) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose, isLoggingOut]);

    if (!isOpen) return null;

    return (
        <div className="logout-modal-overlay" onClick={!isLoggingOut ? onClose : undefined}>
            <div className="logout-modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="logout-modal-content">
                    {/* Icon */}
                    <div className="logout-modal-icon">
                        {isLoggingOut ? (
                            <Loader2 size={48} className="animate-spin" />
                        ) : (
                            <LogOut size={48} />
                        )}
                    </div>

                    {/* Title */}
                    <h2 className="logout-modal-title">
                        {isLoggingOut ? 'Logging out...' : 'Confirm Logout'}
                    </h2>

                    {/* Description */}
                    <p className="logout-modal-description">
                        {isLoggingOut
                            ? 'Please wait while we log you out securely.'
                            : 'Are you sure you want to logout? You\'ll need to sign in again to access your account.'
                        }
                    </p>

                    {/* Action Buttons */}
                    {!isLoggingOut && (
                        <div className="logout-modal-actions">
                            <button
                                className="logout-modal-cancel"
                                onClick={onClose}
                                disabled={isLoggingOut}
                            >
                                Cancel
                            </button>
                            <button
                                className="logout-modal-confirm"
                                onClick={onConfirm}
                                disabled={isLoggingOut}
                            >
                                <LogOut size={16} />
                                Yes, Logout
                            </button>
                        </div>
                    )}

                    {/* Loading State */}
                    {isLoggingOut && (
                        <div className="logout-modal-loading">
                            <div className="logout-progress-bar">
                                <div className="logout-progress-fill"></div>
                            </div>
                            <p className="logout-loading-text">Securing your data...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Mock translation function
const mockTranslate = (key: string) => key;

const Account: React.FC<AccountPageProps> = ({
    onBack,
    activeSection: externalActiveSection,
    setActiveSection: externalSetActiveSection
}) => {
    const t = mockTranslate;
    const router = useRouter();

    const handleBack = () => {
        router.push('/');
    };

    const [internalActiveSection, setInternalActiveSection] = useState<string>('main');
    const activeSection = externalActiveSection || internalActiveSection;
    const setActiveSection = externalSetActiveSection || setInternalActiveSection;
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Logout modal states
    const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);
    const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                setLoading(true);
                setError(null);
                const profile = await getUserProfile();
                setUserProfile(profile);
            } catch (err: any) {
                setError(err.message || 'Failed to load user profile');
                console.error('Error fetching user profile:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchUserProfile();
    }, []);

    const accountSections = [
        {
            id: 'profile',
            title: 'My Profile',
            description: 'Manage your profile',
            icon: User,
            color: '#3b82f6',
            gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
        },
        {
            id: 'orders',
            title: 'My Orders',
            description: 'View your orders details',
            icon: ShoppingBag,
            color: '#10b981',
            gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
        },
        {
            id: 'address',
            title: 'My Address',
            description: 'Manage your addresses',
            icon: MapPin,
            color: '#f59e0b',
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
        },
        {
            id: 'about',
            title: 'About',
            description: 'Read more about us',
            icon: Info,
            color: '#8b5cf6',
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
        },
        {
            id: 'help',
            title: 'Help & Support',
            description: 'Connect with us for any query',
            icon: HelpCircle,
            color: '#ef4444',
            gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
        },
        {
            id: 'faqs',
            title: 'FAQs',
            description: 'View FAQs',
            icon: MessageCircle,
            color: '#06b6d4',
            gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
        }
    ];

    const handleSectionClick = (sectionId: string) => {
        setActiveSection(sectionId);
    };

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const handleConfirmLogout = async () => {
        try {
            setIsLoggingOut(true);
            await new Promise(resolve => setTimeout(resolve, 2000));
            localStorage.clear();
            sessionStorage.clear();
            document.cookie.split(";").forEach((cookie) => {
                const eqPos = cookie.indexOf("=");
                const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            });
            console.log('User logged out successfully');
            await new Promise(resolve => setTimeout(resolve, 500));
            window.location.href = '/';
        } catch (error) {
            console.error('Logout error:', error);
            setIsLoggingOut(false);
            setShowLogoutModal(false);
            alert('Failed to logout. Please try again.');
        }
    };

    const handleCancelLogout = () => {
        if (!isLoggingOut) {
            setShowLogoutModal(false);
            setIsLoggingOut(false);
        }
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long'
            });
        } catch (error) {
            return 'N/A';
        }
    };

    const getFullName = (profile: UserProfile) => {
        const parts = [profile.firstName, profile.middleName, profile.lastName].filter(Boolean);
        return parts.join(' ') || 'User';
    };

    const getProfileImageUrl = (profile: UserProfile) => {
        if (profile.profilePictureUrl && profile.profilePictureUrl !== 'profile/51614_252-2524695_dummy-profile-image-jpg-hd-png-download.webp') {
            return `https://api-prod.yournotebook.in/${profile.profilePictureUrl}`;
        }
        return null;
    };

    const renderMainAccount = () => {
        if (loading) {
            return (
                <div className="account-page-container">
                    <div className="account-page-wrapper">
                        <div className="account-page-header">
                            {onBack && (
                                <button className="account-back-btn" onClick={onBack}>
                                    <ArrowLeft size={24} />
                                </button>
                            )}
                            <h1 className="account-page-title">My Account</h1>
                        </div>
                        <div className="account-page-content">
                            <div className="loading-container">
                                <div className="loading-content">
                                    <Loader2 className="animate-spin loading-spinner" size={40} />
                                    <p className="loading-text">Loading profile...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        if (error) {
            return (
                <div className="account-page-container">
                    <div className="account-page-wrapper">
                        <div className="account-page-header">
                            {onBack && (
                                <button className="account-back-btn" onClick={onBack}>
                                    <ArrowLeft size={24} />
                                </button>
                            )}
                            <h1 className="account-page-title">My Account</h1>
                        </div>
                        <div className="account-page-content">
                            <div className="error-container">
                                <div className="error-content">
                                    <div className="error-icon">
                                        <AlertCircle size={40} />
                                    </div>
                                    <p className="error-message">{error}</p>
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="error-retry-btn"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        if (!userProfile) {
            return null;
        }

        const profileImageUrl = getProfileImageUrl(userProfile);

        return (
            <>
                <div className="order-detail-sticky-header">
                    <button className="order-detail-back-button" onClick={handleBack}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="order-detail-header-title">Profile</h1>
                </div>
                <div className="account-page-container">
                    <div className="account-page-wrapper">
                        <div className="account-page-content">
                            {/* User Profile Section */}
                            <div className="account-profile-section">
                                <div className="account-profile-card">
                                    <div className="account-profile-header">
                                        <div className="account-avatar-container">
                                            <div className="account-avatar">
                                                {profileImageUrl ? (
                                                    <img
                                                        src={profileImageUrl}
                                                        alt="Profile"
                                                        className="avatar-image"
                                                    />
                                                ) : (
                                                    <User size={32} className="account-avatar-icon" />
                                                )}
                                            </div>
                                            <div className="account-profile-info">
                                                <h2 className="account-profile-name">{getFullName(userProfile)}</h2>
                                                <p className="account-profile-phone">{userProfile.userName}</p>
                                                <p className="account-profile-email">{userProfile.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="account-profile-stats">
                                        <div className="account-stat">
                                            <div className="account-stat-icon">
                                                <User size={20} />
                                            </div>
                                            <div className="account-stat-info">
                                                <span className="account-stat-number">{userProfile.userType || 'Student'}</span>
                                                <span className="account-stat-label">User Type</span>
                                            </div>
                                        </div>
                                        <div className="account-stat">
                                            <div className="account-stat-icon">
                                                <Star size={20} />
                                            </div>
                                            <div className="account-stat-info">
                                                <span className="account-stat-number">{userProfile.schoolName || 'Not specified'}</span>
                                                <span className="account-stat-label">Institution</span>
                                            </div>
                                        </div>
                                        <div className="account-stat">
                                            <div className="account-stat-icon">
                                                <Calendar size={20} />
                                            </div>
                                            <div className="account-stat-info">
                                                <span className="account-stat-number">Member</span>
                                                <span className="account-stat-label">Since {formatDate(userProfile.dob)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Account Options Grid */}
                            <div className="account-options-section">
                                <div className="account-options-grid">
                                    {accountSections.map((section) => {
                                        const IconComponent = section.icon;
                                        return (
                                            <div
                                                key={section.id}
                                                className="account-option-card"
                                                onClick={() => handleSectionClick(section.id)}
                                            >
                                                <div
                                                    className="account-option-icon"
                                                    style={{ background: section.gradient }}
                                                >
                                                    <IconComponent size={24} />
                                                </div>
                                                <div className="account-option-content">
                                                    <h3 className="account-option-title">{t(section.title)}</h3>
                                                    <p className="account-option-description">{t(section.description)}</p>
                                                </div>
                                                <ArrowRight size={20} className="account-option-arrow" />
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Logout Button */}
                                <div className="account-logout-section">
                                    <button className="account-logout-btn" onClick={handleLogout}>
                                        <div className="account-logout-icon">
                                            <LogOut size={24} />
                                        </div>
                                        <div className="account-logout-content">
                                            <h3 className="account-logout-title">Logout</h3>
                                            <p className="account-logout-description">Sign out from your account securely</p>
                                        </div>
                                        <ArrowRight size={20} className="account-logout-arrow" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Logout Modal */}
                    <LogoutModal
                        isOpen={showLogoutModal}
                        onClose={handleCancelLogout}
                        onConfirm={handleConfirmLogout}
                        isLoggingOut={isLoggingOut}
                    />
                </div>
            </>
        );
    };

    // Render based on active section
    switch (activeSection) {
        case 'profile':
            router.push('/my-profile');  
            return null;
        case 'orders':
             router.push('/my-orders'); 
              return null;
        case 'address':
             router.push('/my-address');  
              return null;
        case 'about':
     router.push('/about');      
        return null;
        case 'help':
            router.push('/help-support');   
        return null;
     case 'faqs':
        router.push('/faqs');
        return null;
        default:
            return renderMainAccount();
    }
};

export default Account;
