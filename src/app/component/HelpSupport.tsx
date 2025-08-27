//@ts-nocheck
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Phone, Mail, MessageCircle, Clock, Send, Loader2 } from 'lucide-react';
import ProductHeader from './ProductHeader';
import Footer from './Footer';

interface HelpSupportProps {
  onBack: () => void;
}

const HelpSupport: React.FC<HelpSupportProps> = ({ onBack }) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const supportTopics = [
    'Order Issues',
    'Payment Problems',
    'Delivery Queries',
    'Product Information',
    'Returns & Refunds',
    'Account Help',
    'Technical Support',
    'Other',
  ];

  useEffect(() => {
    // Simulate loading delay or fetch data if needed
    const timer = setTimeout(() => setLoading(false), 500); // Adjust delay as needed
    return () => clearTimeout(timer);
  }, []);

  const handleSubmitQuery = () => {
    if (!selectedTopic || !message || !email) {
      alert('Please fill in all required fields');
      return;
    }

    console.log('Support query submitted:', {
      topic: selectedTopic,
      message,
      email,
    });

    setSelectedTopic('');
    setMessage('');
    setEmail('');

    alert('Your query has been submitted successfully. We will get back to you within 24 hours.');
  };

  if (loading) {
    return (
      <>
        <ProductHeader />
        <div
          style={{
            minHeight: 'calc(100vh - 120px)', // Adjust based on header/footer height
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Loader2 className="animate-spin" size={48} />
          <p style={{ marginTop: 10 }}>Loading...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <ProductHeader />
      <div className="order-detail-sticky-header">
        <button className="order-detail-back-button" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="order-detail-header-title">Help and Support</h1>
      </div>
      <div className="account-section-container">
        <div className="account-section-content">
          <div className="help-support-content">
            <div className="help-intro">
              <h3>How can we help you?</h3>
              <p>
                We're here to assist you with any questions or concerns. Choose from the contact options below or
                submit a query.
              </p>
            </div>

            <div className="help-contact-methods">
              <div className="help-contact-card">
                <div className="help-contact-icon">
                  <Phone size={24} />
                </div>
                <div className="help-contact-info">
                  <h4>Call Us</h4>
                  <p>+91-1234567890</p>
                  <span className="help-contact-hours">Mon-Sat: 9 AM - 7 PM</span>
                </div>
              </div>

              <div className="help-contact-card">
                <div className="help-contact-icon">
                  <Mail size={24} />
                </div>
                <div className="help-contact-info">
                  <h4>Email Us</h4>
                  <p>support@yournotebook.com</p>
                  <span className="help-contact-hours">Response within 24 hours</span>
                </div>
              </div>

              <div className="help-contact-card">
                <div className="help-contact-icon">
                  <MessageCircle size={24} />
                </div>
                <div className="help-contact-info">
                  <h4>Live Chat</h4>
                  <p>Chat with our support team</p>
                  <span className="help-contact-hours">Available 24/7</span>
                </div>
              </div>
            </div>

            <div className="help-query-form">
              <h4>Submit a Query</h4>
              <div className="help-form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                />
              </div>

              <div className="help-form-group">
                <label>Topic *</label>
                <select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)} required>
                  <option value="">Select a topic</option>
                  {supportTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="help-form-group">
                <label>Message *</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or question in detail..."
                  rows={5}
                  required
                />
              </div>

              <button className="help-submit-btn" onClick={handleSubmitQuery}>
                <Send size={16} />
                Submit Query
              </button>
            </div>

            <div className="help-response-time">
              <div className="help-response-icon">
                <Clock size={20} />
              </div>
              <div className="help-response-text">
                <p>We typically respond within 2-4 hours during business hours and within 24 hours on weekends.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default HelpSupport;
