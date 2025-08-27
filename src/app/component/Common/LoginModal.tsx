//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useRef, useEffect } from 'react';
import { X, ArrowLeft, Loader2 } from 'lucide-react';
import { sendOTP, verifyOTP } from '@/app/services/api';
interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess?: (userData?: any) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
    const [step, setStep] = useState<'phone' | 'otp'>('phone');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState(['', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [error, setError] = useState('');

    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Reset modal state when closed
    useEffect(() => {
        if (!isOpen) {
            setStep('phone');
            setPhoneNumber('');
            setOtp(['', '', '', '']);
            setError('');
            setCountdown(0);
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }
    }, [isOpen]);

    // Handle countdown
    useEffect(() => {
        if (countdown > 0) {
            intervalRef.current = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [countdown]);

    const handlePhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (phoneNumber.length !== 10) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }

        setIsLoading(true);

        try {
            await sendOTP(phoneNumber);

            // Move to OTP step
            setStep('otp');
            setCountdown(60); // 60 seconds countdown
        } catch (error: any) {
            console.error('Send OTP error:', error);
            setError(error.message || 'Failed to send OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) return;
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 3) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const otpValue = otp.join('');
        if (otpValue.length !== 4) {
            setError('Please enter the complete OTP');
            return;
        }

        setIsLoading(true);

        try {
            const result = await verifyOTP(phoneNumber, otpValue);

            // Success - pass user data to parent component
            onLoginSuccess?.(result);
            onClose();
        } catch (error: any) {
            console.error('Verify OTP error:', error);
            setError(error.message || 'Invalid OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;

        setError('');
        setIsLoading(true);

        try {
            await sendOTP(phoneNumber);
            setCountdown(60);
            setOtp(['', '', '', '']);
        } catch (error: any) {
            console.error('Resend OTP error:', error);
            setError(error.message || 'Failed to resend OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        setStep('phone');
        setOtp(['', '', '', '']);
        setError('');
    };

    if (!isOpen) return null;

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="login-modal-header">
                    {step === 'otp' ? (
                        <button
                            className="login-modal-back-btn"
                            onClick={handleBack}
                            aria-label="Go back"
                        >
                            <ArrowLeft size={24} />
                        </button>
                    ) : (
                        <div className="login-modal-logo">
                            <img src="/logo.jpeg" alt="YourNoteBook" className="login-modal-logo-img" />
                        </div>
                    )}

                    <button
                        className="login-modal-close-btn"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="login-modal-content">
                    {step === 'phone' ? (
                        <>
                            <div className="login-modal-title-section">
                                <h2 className="login-modal-title">India's last minute app</h2>
                                <p className="login-modal-subtitle">Log in or Sign up</p>
                            </div>

                            <form onSubmit={handlePhoneSubmit} className="login-modal-form">
                                <div className="login-modal-input-group">
                                    <div className="login-modal-phone-input">
                                        <span className="login-modal-country-code">+91</span>
                                        <input
                                            type="tel"
                                            placeholder="Enter mobile number"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                            className="login-modal-input"
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                {error && <div className="login-modal-error">{error}</div>}

                                <button
                                    type="submit"
                                    className="login-modal-submit-btn"
                                    disabled={isLoading || phoneNumber.length !== 10}
                                >
                                    {isLoading ? (

                                        <Loader2 size={20} className="login-modal-spinner" />
                                    ) : (
                                        'Continue'
                                    )}
                                </button>
                            </form>

                            <div className="login-modal-terms">
                                <p>
                                    By continuing, you agree to our{' '}
                                    <a href="#" className="login-modal-link">Terms of service</a> &{' '}
                                    <a href="#" className="login-modal-link">Privacy policy</a>
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="login-modal-title-section">
                                <h2 className="login-modal-title">OTP Verification</h2>
                                <p className="login-modal-subtitle">
                                    We have sent a verification code to<br />
                                    <strong>+91-{phoneNumber}</strong>
                                </p>
                            </div>

                            <form onSubmit={handleOtpSubmit} className="login-modal-form">
                                <div className="login-modal-otp-container">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => (otpRefs.current[index] = el)}
                                            type="tel"
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                            className="login-modal-otp-input"
                                            maxLength={1}
                                            disabled={isLoading}
                                        />
                                    ))}
                                </div>

                                {error && <div className="login-modal-error">{error}</div>}

                                <div className="login-modal-resend-section">
                                    {countdown > 0 ? (
                                        <p className="login-modal-countdown">
                                            Resend Code (in {countdown} secs)
                                        </p>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleResendOtp}
                                            className="login-modal-resend-btn"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? 'Sending...' : 'Resend Code'}
                                        </button>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="login-modal-submit-btn"
                                    disabled={isLoading || otp.join('').length !== 4}
                                >
                                    {isLoading ? (
                                        <Loader2 size={20} className="login-modal-spinner" />
                                    ) : (
                                        'Verify & Continue'
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoginModal;