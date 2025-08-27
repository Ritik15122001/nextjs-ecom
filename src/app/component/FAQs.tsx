//@ts-nocheck
import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Search, Loader2 } from 'lucide-react';
import ProductHeader from './ProductHeader';
import Footer from './Footer';

interface FAQ {
    id: string;
    question: string;
    answer: string;
    category: string;
}

interface FAQsProps {
    onBack: () => void;
}

const FAQs: React.FC<FAQsProps> = ({ onBack }) => {
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const faqs: FAQ[] = [
        {
            id: '1',
            question: 'How can I track my order?',
            answer: 'You can track your order by going to "My Orders" section in your account. Click on the order you want to track and you\'ll see real-time updates about your shipment status.',
            category: 'orders'
        },
        {
            id: '2',
            question: 'What payment methods do you accept?',
            answer: 'We accept all major credit/debit cards, UPI payments, net banking, and cash on delivery (COD) for eligible locations.',
            category: 'payment'
        },
        {
            id: '3',
            question: 'How long does delivery take?',
            answer: 'Standard delivery takes 3-7 business days. Express delivery (available in select cities) takes 1-2 business days. Delivery time may vary based on your location and product availability.',
            category: 'shipping'
        },
        {
            id: '4',
            question: 'Can I return or exchange products?',
            answer: 'Yes, we offer a 7-day return policy for most products. Items must be in original condition with packaging. Some products like personalized items may not be eligible for returns.',
            category: 'returns'
        },
        {
            id: '5',
            question: 'Do you offer bulk discounts?',
            answer: 'Yes, we offer special pricing for bulk orders. Please contact our sales team at bulk@yournotebook.com or call +91-1234567890 for custom quotes.',
            category: 'pricing'
        },
        {
            id: '6',
            question: 'How do I create an account?',
            answer: 'You can create an account by clicking on the "Sign Up" button on our homepage. Fill in your details including name, email, and phone number. You\'ll receive a verification code to complete the registration.',
            category: 'account'
        },
        {
            id: '7',
            question: 'Is my personal information secure?',
            answer: 'Yes, we use industry-standard encryption and security measures to protect your personal information. We never share your data with third parties without your consent.',
            category: 'account'
        },
        {
            id: '8',
            question: 'Do you ship internationally?',
            answer: 'Currently, we only ship within India. International shipping is not available at this time, but we\'re working on expanding our services.',
            category: 'shipping'
        }
    ];

    const categories = [
        { id: 'all', name: 'All Categories' },
        { id: 'orders', name: 'Orders' },
        { id: 'payment', name: 'Payment' },
        { id: 'shipping', name: 'Shipping' },
        { id: 'returns', name: 'Returns' },
        { id: 'pricing', name: 'Pricing' },
        { id: 'account', name: 'Account' }
    ];

    useEffect(() => {
        // Simulate loading delay or load necessary data if required
        const timer = setTimeout(() => setLoading(false), 500);
        return () => clearTimeout(timer);
    }, []);

    const filteredFAQs = faqs.filter(faq => {
        const matchesSearch =
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const toggleFAQ = (faqId: string) => {
        setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
    };

    if (loading) {
        return (
            <>
                <ProductHeader />
                <div
                    style={{
                        minHeight: 'calc(100vh - 120px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Loader2 className="animate-spin" size={48} />
                    <p style={{ marginTop: 10 }}>Loading FAQs...</p>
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
                <h1 className="order-detail-header-title">Faqs</h1>
            </div>
            <div className="account-section-container">
                <div className="account-section-content">
                    <div className="faqs-content">
                        <div className="faqs-intro">
                            <h3>Find answers to common questions</h3>
                            <p>Browse through our frequently asked questions or use the search to find specific information.</p>
                        </div>

                        <div className="faqs-search">
                            <div className="faqs-search-box">
                                <Search size={20} />
                                <input
                                    type="text"
                                    placeholder="Search FAQs..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="faqs-categories">
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    className={`faqs-category-btn ${selectedCategory === category.id ? 'active' : ''}`}
                                    onClick={() => setSelectedCategory(category.id)}
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>

                        <div className="faqs-list">
                            {filteredFAQs.length > 0 ? (
                                filteredFAQs.map((faq) => (
                                    <div key={faq.id} className="faq-item">
                                        <button className="faq-question" onClick={() => toggleFAQ(faq.id)}>
                                            <span>{faq.question}</span>
                                            {expandedFAQ === faq.id ? (
                                                <ChevronUp size={20} />
                                            ) : (
                                                <ChevronDown size={20} />
                                            )}
                                        </button>
                                        {expandedFAQ === faq.id && (
                                            <div className="faq-answer">
                                                <p>{faq.answer}</p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="faqs-no-results">
                                    <p>No FAQs found matching your search criteria.</p>
                                </div>
                            )}
                        </div>

                        <div className="faqs-contact">
                            <h4>Still have questions?</h4>
                            <p>Can't find what you're looking for? Our support team is here to help.</p>
                            <button className="faqs-contact-btn">Contact Support</button>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default FAQs;
