// @ts-ignore
// @ts-nocheck
'use client';
import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCards';
import { useLanguage } from '../context/LanguageContext';
import { Filter, X, ChevronDown, Star, RotateCcw, ChevronLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ViewCartBanner from './Common/ViewCartBanner';

// Hook for responsive check
const useMediaQuery = (query: string): boolean => {
    const [matches, setMatches] = useState(false);
    useEffect(() => {
        const media = window.matchMedia(query);
        const listener = () => setMatches(media.matches);
        listener();
        media.addEventListener('change', listener);
        return () => media.removeEventListener('change', listener);
    }, [query]);
    return matches;
};

// Debounce hook
const useDebounce = (value, delay) => {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debounced;
};

const AllProducts = ({ products = [], title, onBack }) => {
    const { t } = useLanguage();
    const isMobile = useMediaQuery('(max-width: 768px)');

    const safeProducts = Array.isArray(products) ? products : [];
    const [searchTerm, setSearchTerm] = useState('');
    const [quantities, setQuantities] = useState({});
    const [showFilters, setShowFilters] = useState(false);

    // Active Filters State
    const [activeFilters, setActiveFilters] = useState({
        category: 'all',
        sort: 'name',
        sortOrder: 'ASC'
    });

    // Filter options config
    const [filterOptions, setFilterOptions] = useState({
        categories: [],
        priceRange: { min: 0, max: 1000 },
        ratings: [4, 3, 2, 1],
        sortOptions: [
            { value: 'name', label: 'Name A-Z' },
            { value: 'price-low', label: 'Price: Low to High' },
            { value: 'price-high', label: 'Price: High to Low' },
            { value: 'rating', label: 'Rating' },
            { value: 'discount', label: 'Discount' }
        ]
    });

    useEffect(() => {
        if (safeProducts.length > 0) {
            const categories = Array.from(new Set(safeProducts.map(p => p.category)));
            const prices = safeProducts.map(p => p.discountedPrice).filter(p => p > 0);
            const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000;
            setFilterOptions(prev => ({
                ...prev,
                categories,
                priceRange: { min: 0, max: maxPrice }
            }));
        }
    }, [safeProducts]);



    
    // Section toggle states
    const [expandedSections, setExpandedSections] = useState({
        category: false,
        price: false,
        rating: false,
        sort: true
    });

    const [priceInputs, setPriceInputs] = useState({ min: '', max: '' });
    const debouncedPriceInputs = useDebounce(priceInputs, 500);

    // Apply debounce price filters in desktop mode
    useEffect(() => {
        if (!isMobile) {
            setActiveFilters(prev => ({
                ...prev,
                priceMin: debouncedPriceInputs.min ? parseFloat(debouncedPriceInputs.min) : undefined,
                priceMax: debouncedPriceInputs.max ? parseFloat(debouncedPriceInputs.max) : undefined
            }));
        }
    }, [debouncedPriceInputs, isMobile]);

    const handlePriceInputChange = (type, val) => {
        setPriceInputs(prev => ({ ...prev, [type]: val }));
    };

    const handleFilterChange = (key, value) => {
        setActiveFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearAllFilters = () => {
        setActiveFilters({ sort: 'name', sortOrder: 'ASC', category: 'all' });
        setPriceInputs({ min: '', max: '' });
    };

    const applyFilters = () => {
        setActiveFilters(prev => ({
            ...prev,
            priceMin: priceInputs.min ? parseFloat(priceInputs.min) : undefined,
            priceMax: priceInputs.max ? parseFloat(priceInputs.max) : undefined
        }));
        if (isMobile) setShowFilters(false);
    };

    const hasActiveFilters = () => {
        return (
            (activeFilters.category && activeFilters.category !== 'all') ||
            activeFilters.priceMin ||
            activeFilters.priceMax ||
            activeFilters.rating ||
            (activeFilters.sort && activeFilters.sort !== 'name')
        );
    };

    const getActiveFiltersCount = () => {
        let count = 0;
        if (activeFilters.category && activeFilters.category !== 'all') count++;
        if (activeFilters.priceMin || activeFilters.priceMax) count++;
        if (activeFilters.rating) count++;
        if (activeFilters.sort && activeFilters.sort !== 'name') count++;
        return count;
    };

    // Filter products
    const filteredProducts = safeProducts.filter(product => {
        const matchesSearch = searchTerm === '' ||
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory = !activeFilters.category || activeFilters.category === 'all' || product.category === activeFilters.category;
        const matchesPriceMin = !activeFilters.priceMin || product.discountedPrice >= activeFilters.priceMin;
        const matchesPriceMax = !activeFilters.priceMax || product.discountedPrice <= activeFilters.priceMax;
        const matchesRating = !activeFilters.rating || product.avgRating >= activeFilters.rating;

        return matchesSearch && matchesCategory && matchesPriceMin && matchesPriceMax && matchesRating;
    });

    // Sort products
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        switch (activeFilters.sort) {
            case 'price-low': return a.discountedPrice - b.discountedPrice;
            case 'price-high': return b.discountedPrice - a.discountedPrice;
            case 'rating': return b.avgRating - a.avgRating;
            case 'discount':
                return parseFloat(b.discount || '0') - parseFloat(a.discount || '0');
            default: return a.name.localeCompare(b.name);
        }
    });

    const { getTotalItems, getTotalAmount, showCartBanner, setShowCartBanner } = useCart();

    // Prevent scrolling when mobile filter open
    useEffect(() => {
        document.body.style.overflow = showFilters && isMobile ? 'hidden' : '';
    }, [showFilters, isMobile]);

    const renderStars = rating => (
        <div className="filter-stars">
            {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} size={14} className={star <= rating ? 'filter-star-filled' : 'filter-star-empty'} />
            ))}
        </div>
    );

    // Filter Sidebar/Dashboard UI
    const filterSidebar = (
        <div className="filter-content">
            <div className="filter-header">
                <div className="filter-title-section">
                    {isMobile && (
                        <button onClick={() => setShowFilters(false)} className="filter-back-btn">
                            <ChevronLeft size={20} />
                        </button>
                    )}
                    <Filter size={20} /><h3>Filters</h3>
                    {hasActiveFilters() && <span className="filter-count-badge">{getActiveFiltersCount()}</span>}
                </div>
                <div className="filter-header-actions">
                    {hasActiveFilters() && (
                        <button onClick={clearAllFilters} className="filter-clear-btn">
                            <RotateCcw size={16} /> {!isMobile && 'Clear All'}
                        </button>
                    )}
                    {!isMobile && (
                        <button onClick={() => setShowFilters(false)} className="filter-close-btn">
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            <div className="filter-body">
                {/* Category Filter */}
                {/* {filterOptions.categories.length > 0 && (
                    <div className="filter-section">
                        <button onClick={() => setExpandedSections(p => ({ ...p, category: !p.category }))} className="filter-section-header">
                            <span>Category</span>
                            <ChevronDown className={`filter-chevron ${expandedSections.category ? 'expanded' : ''}`} />
                        </button>
                        {expandedSections.category && (
                            <div className="filter-section-content filter-categories">
                                <label className="filter-radio-label">
                                    <input type="radio" name="category" value="all" checked={activeFilters.category === 'all'}
                                        onChange={() => handleFilterChange('category', 'all')} className="filter-radio" />
                                    <span className="filter-radio-text">All</span>
                                </label>
                                {filterOptions.categories.map(cat => (
                                    <label key={cat} className="filter-radio-label">
                                        <input type="radio" name="category" value={cat} checked={activeFilters.category === cat}
                                            onChange={() => handleFilterChange('category', cat)} className="filter-radio" />
                                        <span className="filter-radio-text">{cat}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                )} */}

                {/* Price Filter */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, price: !p.price }))} className="filter-section-header">
                        <span>Price Range</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.price ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.price && (
                        <div className="filter-section-content">
                            <div className="filter-price-inputs">
                                <div className="filter-price-input-group">
                                    <label>Min Price</label>
                                    <input type="text" value={priceInputs.min} onChange={e => handlePriceInputChange('min', e.target.value)} className="filter-price-input" />
                                </div>
                                <div className="filter-price-separator">to</div>
                                <div className="filter-price-input-group">
                                    <label>Max Price</label>
                                    <input type="text" value={priceInputs.max} onChange={e => handlePriceInputChange('max', e.target.value)} className="filter-price-input" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Rating Filter */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, rating: !p.rating }))} className="filter-section-header">
                        <span>Customer Rating</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.rating ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.rating && (
                        <div className="filter-section-content filter-ratings">
                            <label className="filter-rating-label">
                                <input type="radio" name="rating" value="" checked={!activeFilters.rating}
                                    onChange={() => handleFilterChange('rating', undefined)} className="filter-radio" />
                                <span className="filter-radio-text">All Ratings</span>
                            </label>
                            {filterOptions.ratings.map(r => (
                                <label key={r} className="filter-rating-label">
                                    <input type="radio" name="rating" value={r} checked={activeFilters.rating === r}
                                        onChange={() => handleFilterChange('rating', r)} className="filter-radio" />
                                    <div className="filter-rating-content">
                                        {renderStars(r)}
                                        <span>& Up</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sort Filter */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, sort: !p.sort }))} className="filter-section-header">
                        <span>Sort By</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.sort ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.sort && (
                        <div className="filter-section-content filter-sort-options">
                            {filterOptions.sortOptions.map(opt => (
                                <label key={opt.value} className="filter-radio-label">
                                    <input type="radio" name="sort" value={opt.value} checked={activeFilters.sort === opt.value}
                                        onChange={() => handleFilterChange('sort', opt.value)} className="filter-radio" />
                                    <span className="filter-radio-text">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {isMobile && (
                <div className="filter-footer">
                    <div className="filter-footer-buttons">
                        <button onClick={clearAllFilters} className="filter-clear-all-btn">Clear All</button>
                        <button onClick={applyFilters} className="filter-apply-btn">Apply Filters</button>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="allProduct-container">
            <div className="allProduct-result-count">
                Showing {sortedProducts.length} of {safeProducts.length} products
                {isMobile && safeProducts.length > 0 && (
                    <button onClick={() => setShowFilters(true)} className="allProduct-filter-toggle mobile-filter-btn">
                        <span className="filter-btn-text">Filter</span>
                        {hasActiveFilters() && <span className="filter-count-badge">{getActiveFiltersCount()}</span>}
                    </button>
                )}
            </div>

            <div className="allProduct-content">
                {!isMobile && safeProducts.length > 0 && (
                    <div className="filter-sidebar">{filterSidebar}</div>
                )}

                <div className={`allProduct-main ${!isMobile && safeProducts.length > 0 ? 'with-sidebar' : ''}`}>
                    {sortedProducts.length > 0 ? (
                        <div className="allProduct-grid">
                            {sortedProducts.map(product => (
                                <ProductCard key={product.id} product={product} onQuantityChange={(id, q) => setQuantities(prev => ({ ...prev, [id]: q }))} initialQuantity={quantities[product.id] || 0} />
                            ))}
                        </div>
                    ) : (
                        <div className="allProduct-no-results">
                            <p>{t('no_products_found')}</p>
                            <p>Try adjusting your search or filters</p>
                        </div>
                    )}
                </div>
            </div>

            {isMobile && showFilters && (
                <div className="filter-mobile-overlay">
                    <div className="filter-mobile-sidebar">{filterSidebar}</div>
                </div>
            )}

            {showCartBanner && getTotalItems() > 0 && (
                <ViewCartBanner itemCount={getTotalItems()} totalAmount={getTotalAmount()} onViewCartClick={() => { }} onClose={() => setShowCartBanner(false)} isVisible={true} />
            )}
        </div>
    );
};

export default AllProducts;
