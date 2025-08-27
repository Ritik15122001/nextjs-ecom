import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';


export default function HelpSupport() {
    const handleWhatsAppClick = () => {
        const phoneNumber = "1234567890"; // Replace with your actual WhatsApp business number
        const message = "Hello! I need help with my order. Can you please assist me?"; // Pre-defined message
        const encodedMessage = encodeURIComponent(message);

        // WhatsApp URL format
        const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        // Open WhatsApp in a new tab/window
        window.open(whatsappURL, '_blank');
    };
    return (
        <div className="help-support-main-container">
            {/* Header Section */}
            <div className="help-support-header-section">
                <div className="help-support-header-overlay"></div>
                <div className="help-support-header-content">
                    <div className="help-support-header-inner">
                        <div className="help-support-header-text-center">
                            <div className="help-support-get-in-touch-badge">
                                <span className="help-support-badge-text">Get in touch with us</span>
                            </div>
                        </div>

                        <div className="help-support-hero-image-container">
                            <div className="help-support-hero-image-wrapper">
                                <img
                                    src='/supportimg.png'
                                    alt="Call Support Illustration"
                                    className="help-support-hero-image"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Wave decoration */}
                <div className="help-support-wave-decoration">
                    <svg viewBox="0 0 1200 120" className="help-support-wave-svg">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
                    </svg>
                </div>
            </div>

            {/* Contact Information Section */}
            <div className="help-support-contact-section">
                <div className="help-support-contact-inner">
                    <div className="help-support-contact-header">
                        <h2 className="help-support-contact-title">Contact Information</h2>
                        <p className="help-support-contact-description">
                            Thank you for visiting our website! We value your feedback and are here to help with any questions or concerns you may have
                        </p>
                    </div>

                    {/* Contact Cards */}
                    <div className="help-support-contact-cards">
                        {/* Location Card */}
                        <div className="help-support-contact-card">
                            <div className="help-support-card-header help-support-location-header">
                                <div className="help-support-card-header-content">
                                    <div className="help-support-icon-wrapper help-support-location-icon">
                                        <MapPin className="help-support-icon" />
                                    </div>
                                    <h3 className="help-support-card-title help-support-location-title">Our Location</h3>
                                </div>
                            </div>
                            <div className="help-support-card-content">
                                <p className="help-support-card-text">New Delhi Mayor Galli, Unknown, India</p>
                            </div>
                        </div>

                        {/* Phone Card */}
                        <div className="help-support-contact-card">
                            <div className="help-support-card-header help-support-phone-header">
                                <div className="help-support-card-header-content">
                                    <div className="help-support-icon-wrapper help-support-phone-icon">
                                        <Phone className="help-support-icon" />
                                    </div>
                                    <h3 className="help-support-card-title help-support-phone-title">Our Number</h3>
                                </div>
                            </div>
                            <div className="help-support-card-content">
                                <a href="tel:(310) 484-7126" className="help-support-card-link help-support-phone-link">
                                    (310) 484-7126
                                </a>
                            </div>
                        </div>

                        {/* Email Card */}
                        <div className="help-support-contact-card">
                            <div className="help-support-card-header help-support-email-header">
                                <div className="help-support-card-header-content">
                                    <div className="help-support-icon-wrapper help-support-email-icon">
                                        <Mail className="help-support-icon" />
                                    </div>
                                    <h3 className="help-support-card-title help-support-email-title">Our Mail</h3>
                                </div>
                            </div>
                            <div className="help-support-card-content">
                                <a href="mailto:yournotebook700@gmail.com" className="help-support-card-link help-support-email-link">
                                    yournotebook700@gmail.com
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* WhatsApp Button */}
                    <div className="help-support-whatsapp-container">
                        <button
                            className="help-support-whatsapp-button"
                            onClick={handleWhatsAppClick}
                        >
                            <MessageCircle className="help-support-whatsapp-icon" />
                            Chat With us on WhatsApp
                        </button>
                    </div>

                    {/* Customer Also Bought Section */}
                    <div className="help-support-customer-section">
                        <div className="help-support-customer-content">
                            <div className="help-support-customer-badge">
                                CUSTOMER ALSO BOUGHT
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>


    );
}