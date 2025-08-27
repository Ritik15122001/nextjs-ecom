// @ts-ignore
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCards';
import ViewCartBanner from './Common/ViewCartBanner';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { Filter, X, ChevronDown, Star, RotateCcw, ChevronLeft } from 'lucide-react';

// Media query hook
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

interface Product {
    id: number;
    name: string;
    category: string;
    code: string;
    unitPrice: number;
    discount: string | null;
    discountedPrice: number;
    inStock: boolean;
    displayImage: string;
    avgRating: number;
    totalRating: number;
    minLimit: number;
    maxLimit: number;
}

interface CategoryProductsProps {
    products: Product[];
    categoryName: string;
    categoryId: string;
    totalProducts: number;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onBack?: () => void;
}

const CategoryProducts: React.FC<CategoryProductsProps> = ({
    products,
    categoryName,
    totalProducts,
    currentPage,
    totalPages,
    onPageChange,
}) => {
    const { t } = useLanguage();
    const { getTotalItems, getTotalAmount, showCartBanner, setShowCartBanner } = useCart();
    const isMobile = useMediaQuery('(max-width: 768px)');

    const [searchTerm, setSearchTerm] = useState('');
    const [quantities, setQuantities] = useState({});
    const [showFilters, setShowFilters] = useState(false);

    // Active filters
    const [activeFilters, setActiveFilters] = useState({
        category: 'all',
        sort: 'name',
        sortOrder: 'ASC'
    });

    // Filter options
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
        if (products.length > 0) {
            const categories = Array.from(new Set(products.map(p => p.category)));
            const prices = products.map(p => p.discountedPrice).filter(p => p > 0);
            const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000;
            setFilterOptions(prev => ({
                ...prev,
                categories,
                priceRange: { min: 0, max: maxPrice }
            }));
        }
    }, [products]);

    const [expandedSections, setExpandedSections] = useState({
        category: false,
        price: false,
        rating: false,
        sort: true
    });

    const [priceInputs, setPriceInputs] = useState({ min: '', max: '' });
    const debouncedPriceInputs = useDebounce(priceInputs, 500);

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

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            searchTerm === '' ||
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.code.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
            !activeFilters.category || activeFilters.category === 'all' || product.category === activeFilters.category;

        const matchesPriceMin =
            !activeFilters.priceMin || product.discountedPrice >= activeFilters.priceMin;
        const matchesPriceMax =
            !activeFilters.priceMax || product.discountedPrice <= activeFilters.priceMax;

        const matchesRating = !activeFilters.rating || product.avgRating >= activeFilters.rating;

        return matchesSearch && matchesCategory && matchesPriceMin && matchesPriceMax && matchesRating;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        switch (activeFilters.sort) {
            case 'price-low':
                return a.discountedPrice - b.discountedPrice;
            case 'price-high':
                return b.discountedPrice - a.discountedPrice;
            case 'rating':
                return b.avgRating - a.avgRating;
            case 'discount':
                const aDiscount = a.discount ? parseFloat(a.discount) : 0;
                const bDiscount = b.discount ? parseFloat(b.discount) : 0;
                return bDiscount - aDiscount;
            default:
                return a.name.localeCompare(b.name);
        }
    });

    const renderStars = rating => (
        <div className="filter-stars">
            {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} size={14} className={star <= rating ? 'filter-star-filled' : 'filter-star-empty'} />
            ))}
        </div>
    );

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
                {/* {filterOptions.categories.length > 0 && (
                    <div className="filter-section">
                        <button onClick={() => setExpandedSections(p => ({ ...p, category: !p.category }))} className="filter-section-header">
                            <span>Category</span>
                            <ChevronDown className={`filter-chevron ${expandedSections.category ? 'expanded' : ''}`} />
                        </button>
                        {expandedSections.category && (
                            <div className="filter-section-content filter-categories">
                                <label className="filter-radio-label">
                                    <input type="radio" name="category" checked={activeFilters.category === 'all'} onChange={() => handleFilterChange('category', 'all')} className="filter-radio" />
                                    <span className="filter-radio-text">All</span>
                                </label>
                                {filterOptions.categories.map(cat => (
                                    <label key={cat} className="filter-radio-label">
                                        <input type="radio" name="category" checked={activeFilters.category === cat} onChange={() => handleFilterChange('category', cat)} className="filter-radio" />
                                        <span className="filter-radio-text">{cat}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                )} */}

                {/* Price */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, price: !p.price }))} className="filter-section-header">
                        <span>Price Range</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.price ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.price && (
                        <div className="filter-section-content">
                            <div className="filter-price-inputs">
                                <div className="filter-price-input-group">
                                    <label>Min</label>
                                    <input type="text" value={priceInputs.min} onChange={e => handlePriceInputChange('min', e.target.value)} className="filter-price-input" />
                                </div>
                                <div className="filter-price-separator">to</div>
                                <div className="filter-price-input-group">
                                    <label>Max</label>
                                    <input type="text" value={priceInputs.max} onChange={e => handlePriceInputChange('max', e.target.value)} className="filter-price-input" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Rating */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, rating: !p.rating }))} className="filter-section-header">
                        <span>Rating</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.rating ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.rating && (
                        <div className="filter-section-content filter-ratings">
                            <label className="filter-rating-label">
                                <input type="radio" name="rating" checked={!activeFilters.rating} onChange={() => handleFilterChange('rating', undefined)} className="filter-radio" />
                                <span>All Ratings</span>
                            </label>
                            {filterOptions.ratings.map(r => (
                                <label key={r} className="filter-rating-label">
                                    <input type="radio" name="rating" checked={activeFilters.rating === r} onChange={() => handleFilterChange('rating', r)} className="filter-radio" />
                                    <div className="filter-rating-content">
                                        {renderStars(r)} <span>& Up</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sort */}
                <div className="filter-section">
                    <button onClick={() => setExpandedSections(p => ({ ...p, sort: !p.sort }))} className="filter-section-header">
                        <span>Sort By</span>
                        <ChevronDown className={`filter-chevron ${expandedSections.sort ? 'expanded' : ''}`} />
                    </button>
                    {expandedSections.sort && (
                        <div className="filter-section-content filter-sort-options">
                            {filterOptions.sortOptions.map(opt => (
                                <label key={opt.value} className="filter-radio-label">
                                    <input type="radio" name="sort" checked={activeFilters.sort === opt.value} onChange={() => handleFilterChange('sort', opt.value)} className="filter-radio" />
                                    <span className="filter-radio-text">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {isMobile && (
                <div className="filter-footer">
                    <button onClick={clearAllFilters} className="filter-clear-all-btn">Clear All</button>
                    <button onClick={applyFilters} className="filter-apply-btn">Apply Filters</button>
                </div>
            )}
        </div>
    );

    const renderPagination = () => {
        if (totalPages <= 1) return null;

        const pages = [];

        // Previous button
        pages.push(
            <button
                key="prev"
                className="pagination-btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                ← Prev
            </button>
        );

        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            pages.push(
                <button
                    key={i}
                    className={`pagination-btn ${i === currentPage ? 'active' : ''}`}
                    onClick={() => onPageChange(i)}
                    disabled={i === currentPage}
                >
                    {i}
                </button>
            );
        }

        // Next button
        pages.push(
            <button
                key="next"
                className="pagination-btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            >
                Next →
            </button>
        );

        return <div className="pagination-container">{pages}</div>;
    };


    return (
        <div className="categoryProduct-container">
            <div className="categoryProduct-wrapper">
                <div className="categoryProduct-result-info">
                    <div className="categoryProduct-result-count">
                        Showing {sortedProducts.length} of {totalProducts} products
                    </div>
                    {products.length > 0 && isMobile && (
                        <button onClick={() => setShowFilters(true)} className="mobile-filter-btn">
                            <span>Filter</span>
                            {hasActiveFilters() && <span className="filter-count-badge">{getActiveFiltersCount()}</span>}
                        </button>
                    )}
                </div>

                <div className="categoryProduct-content">
                    {!isMobile && products.length > 0 && <div className="filter-sidebar">{filterSidebar}</div>}
                    <div className={`categoryProduct-main ${!isMobile && products.length > 0 ? 'with-sidebar' : ''}`}>
                        {sortedProducts.length > 0 ? (
                            <>
                                <div className="categoryProduct-grid">
                                    {sortedProducts.map(product => (
                                        <ProductCard key={product.id} product={product} onQuantityChange={(id, q) => setQuantities(prev => ({ ...prev, [id]: q }))} initialQuantity={quantities[product.id] || 0} />
                                    ))}
                                </div>
                                {renderPagination()}
                            </>
                        ) : <p>{t('no_products_found')}</p>}
                    </div>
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

export default CategoryProducts;
