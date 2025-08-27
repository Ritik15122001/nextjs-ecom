// @ts-ignore
// @ts-nocheck
'use client';
import React, { useState, useEffect, useRef } from 'react';
import ProductCard from './ProductCards';
import { useLanguage } from '../context/LanguageContext';
import { ChevronLeft, ChevronRight, Loader2, Filter, X, ChevronDown, Star, RotateCcw } from 'lucide-react';
import { searchProductsAutocomplete } from '../services/api';

// media query hook
const useMediaQuery = (query: string) => {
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

// debounce
const useDebounce = (value, delay) => {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debounced;
};

const SearchResults = ({ searchQuery }) => {
    const { t } = useLanguage();
    const isMobile = useMediaQuery('(max-width: 768px)');

    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({ pageNo: 1, pageSize: 20, pageCount: 0, totalRecordCount: 0 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState(searchQuery);
    const [quantities, setQuantities] = useState({});
    const [showFilters, setShowFilters] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // FILTER STATES
    const [activeFilters, setActiveFilters] = useState({
        category: 'all',
        sort: 'original',
        sortOrder: 'ASC'
    });

    const [filterOptions, setFilterOptions] = useState({
        categories: [],
        priceRange: { min: 0, max: 1000 },
        ratings: [4, 3, 2, 1],
        sortOptions: [
            { value: 'original', label: 'Original Order' },
            { value: 'name', label: 'Name A-Z' },
            { value: 'price-low', label: 'Price: Low to High' },
            { value: 'price-high', label: 'Price: High to Low' },
            { value: 'rating', label: 'Rating' },
            { value: 'discount', label: 'Discount' }
        ]
    });

    const prevFiltersRef = useRef(activeFilters);

    const searchProducts = async (query, page = 1) => {
        if (!query.trim()) return;
        setLoading(true);
        setError(null);
        setHasSearched(true);

        try {
            const apiFilters = {
                category: activeFilters.category !== 'all' ? activeFilters.category : undefined,
                priceMin: activeFilters.priceMin,
                priceMax: activeFilters.priceMax,
                rating: activeFilters.rating,
                sort: activeFilters.sort === 'original' ? 'Discount' : activeFilters.sort,
                sortOrder: activeFilters.sortOrder
            };

            const results = await searchProductsAutocomplete(query, page, apiFilters);
            let productsData = [];
            let pagingData = pagination;

            if (results.products && results.paging) {
                productsData = results.products.data || results.products;
                pagingData = results.paging;
            } else if (Array.isArray(results)) {
                productsData = results;
                pagingData = {
                    pageNo: page,
                    pageSize: 20,
                    pageCount: Math.ceil(results.length / 20),
                    totalRecordCount: results.length
                };
            } else {
                productsData = results.data || [];
                pagingData =
                    results.paging || {
                        pageNo: page,
                        pageSize: 20,
                        pageCount: 1,
                        totalRecordCount: results.data?.length || 0
                    };
            }

            const productsWithIndex = productsData.map((p, i) => ({ ...p, originalIndex: i }));
            setProducts(productsWithIndex);
            setPagination(pagingData);

            const categories = Array.from(new Set(productsWithIndex.map(p => p.category)));
            const prices = productsWithIndex.map(p => p.discountedPrice).filter(p => p > 0);
            const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000;

            setFilterOptions(prev => ({
                ...prev,
                categories,
                priceRange: { min: 0, max: maxPrice }
            }));
        } catch (err) {
            setError(err.message || 'An error occurred');
            setProducts([]);
            setPagination({ pageNo: 1, pageSize: 20, pageCount: 0, totalRecordCount: 0 });
        } finally {
            setLoading(false);
        }
    };

    // Debounced search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchTerm.trim()) {
                searchProducts(searchTerm, 1);
                setCurrentPage(1);
            } else {
                setProducts([]);
                setHasSearched(false);
                setPagination({ pageNo: 1, pageSize: 20, pageCount: 0, totalRecordCount: 0 });
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    useEffect(() => {
        setSearchTerm(searchQuery);
    }, [searchQuery]);

    useEffect(() => {
        const prev = prevFiltersRef.current;
        if (JSON.stringify(prev) !== JSON.stringify(activeFilters)) {
            prevFiltersRef.current = activeFilters;
            if (hasSearched && searchTerm.trim()) {
                setTimeout(() => {
                    searchProducts(searchTerm, 1);
                    setCurrentPage(1);
                }, 100);
            }
        }
    }, [activeFilters, hasSearched, searchTerm]);

    const handlePageChange = page => {
        if (page >= 1 && page <= pagination.pageCount && page !== currentPage && !loading) {
            setCurrentPage(page);
            searchProducts(searchTerm, page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Filtered + sorted products
    const filteredProducts = products.filter(product => {
        const matchesCategory =
            activeFilters.category === 'all' || product.category === activeFilters.category;
        const matchesPriceMin =
            !activeFilters.priceMin || product.discountedPrice >= activeFilters.priceMin;
        const matchesPriceMax =
            !activeFilters.priceMax || product.discountedPrice <= activeFilters.priceMax;
        const matchesRating = !activeFilters.rating || product.avgRating >= activeFilters.rating;
        return matchesCategory && matchesPriceMin && matchesPriceMax && matchesRating;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        switch (activeFilters.sort) {
            case 'price-low':
                return a.discountedPrice - b.discountedPrice;
            case 'price-high':
                return b.discountedPrice - a.discountedPrice;
            case 'rating':
                return b.avgRating - a.avgRating;
            case 'name':
                return a.name.localeCompare(b.name);
            case 'discount':
                return parseFloat(b.discount || '0') - parseFloat(a.discount || '0');
            case 'original':
            default:
                return (a.originalIndex || 0) - (b.originalIndex || 0);
        }
    });

    const handleQuantityChange = (id, q) =>
        setQuantities(prev => ({ ...prev, [id]: q }));

    // Filter UI state
    const [expandedSections, setExpandedSections] = useState({
        category: false,
        price: false,
        rating: false,
        sort: true
    });
    const [priceInputs, setPriceInputs] = useState({ min: '', max: '' });
    const debouncedPriceInputs = useDebounce(priceInputs, 500);

    useEffect(() => {
        setActiveFilters(prev => ({
            ...prev,
            priceMin: debouncedPriceInputs.min
                ? parseFloat(debouncedPriceInputs.min)
                : undefined,
            priceMax: debouncedPriceInputs.max
                ? parseFloat(debouncedPriceInputs.max)
                : undefined
        }));
    }, [debouncedPriceInputs]);

    const renderStars = rating => (
        <div className="filter-stars">
            {[1, 2, 3, 4, 5].map(star => (
                <Star
                    key={star}
                    size={14}
                    className={star <= rating ? 'filter-star-filled' : 'filter-star-empty'}
                />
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
                    <Filter size={20} />
                    <h3>Filters</h3>
                </div>
                <div className="filter-header-actions">
                    <button
                        onClick={() => {
                            setActiveFilters({ sort: 'original', sortOrder: 'ASC', category: 'all' });
                            setPriceInputs({ min: '', max: '' });
                        }}
                        className="filter-clear-btn"
                    >
                        <RotateCcw size={16} /> {!isMobile && 'Clear All'}
                    </button>
                    {!isMobile && (
                        <button onClick={() => setShowFilters(false)} className="filter-close-btn">
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            <div className="filter-body">
                {/* Price */}
                <div className="filter-section">
                    <button
                        onClick={() =>
                            setExpandedSections(p => ({ ...p, price: !p.price }))
                        }
                        className="filter-section-header"
                    >
                        <span>Price Range</span>
                        <ChevronDown
                            className={`filter-chevron ${expandedSections.price ? 'expanded' : ''}`}
                        />
                    </button>
                    {expandedSections.price && (
                        <div className="filter-section-content">
                            <div className="filter-price-inputs">
                                <div className="filter-price-input-group">
                                    <label>Min</label>
                                    <input
                                        value={priceInputs.min}
                                        onChange={e =>
                                            setPriceInputs(prev => ({ ...prev, min: e.target.value }))
                                        }
                                        className="filter-price-input"
                                    />
                                </div>
                                <div className="filter-price-separator">to</div>
                                <div className="filter-price-input-group">
                                    <label>Max</label>
                                    <input
                                        value={priceInputs.max}
                                        onChange={e =>
                                            setPriceInputs(prev => ({ ...prev, max: e.target.value }))
                                        }
                                        className="filter-price-input"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Rating */}
                <div className="filter-section">
                    <button
                        onClick={() =>
                            setExpandedSections(p => ({ ...p, rating: !p.rating }))
                        }
                        className="filter-section-header"
                    >
                        <span>Rating</span>
                        <ChevronDown
                            className={`filter-chevron ${expandedSections.rating ? 'expanded' : ''}`}
                        />
                    </button>
                    {expandedSections.rating && (
                        <div className="filter-section-content filter-ratings">
                            <label className="filter-rating-label">
                                <input
                                    type="radio"
                                    name="rating"
                                    checked={!activeFilters.rating}
                                    onChange={() =>
                                        setActiveFilters(prev => ({ ...prev, rating: undefined }))
                                    }
                                    className="filter-radio"
                                />
                                <span>All Ratings</span>
                            </label>
                            {filterOptions.ratings.map(r => (
                                <label key={r} className="filter-rating-label">
                                    <input
                                        type="radio"
                                        name="rating"
                                        checked={activeFilters.rating === r}
                                        onChange={() =>
                                            setActiveFilters(prev => ({ ...prev, rating: r }))
                                        }
                                        className="filter-radio"
                                    />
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
                    <button
                        onClick={() =>
                            setExpandedSections(p => ({ ...p, sort: !p.sort }))
                        }
                        className="filter-section-header"
                    >
                        <span>Sort By</span>
                        <ChevronDown
                            className={`filter-chevron ${expandedSections.sort ? 'expanded' : ''}`}
                        />
                    </button>
                    {expandedSections.sort && (
                        <div className="filter-section-content filter-sort-options">
                            {filterOptions.sortOptions.map(opt => (
                                <label key={opt.value} className="filter-radio-label">
                                    <input
                                        type="radio"
                                        name="sort"
                                        checked={activeFilters.sort === opt.value}
                                        onChange={() =>
                                            setActiveFilters(prev => ({ ...prev, sort: opt.value }))
                                        }
                                        className="filter-radio"
                                    />
                                    <span className="filter-radio-text">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {isMobile && (
                <div className="filter-footer">
                    <button
                        onClick={() => {
                            setActiveFilters({ sort: 'original', sortOrder: 'ASC', category: 'all' });
                            setPriceInputs({ min: '', max: '' });
                        }}
                        className="filter-clear-all-btn"
                    >
                        Clear All
                    </button>
                    <button
                        onClick={() => setShowFilters(false)}
                        className="filter-apply-btn"
                    >
                        Apply Filters
                    </button>
                </div>
            )}
        </div>
    );

    const PaginationComponent = () => {
        if (pagination.pageCount <= 1) return null;
        const getVisiblePages = () => {
            const pages = [];
            const current = pagination.pageNo;
            const total = pagination.pageCount;
            if (current > 3) {
                pages.push(1);
                if (current > 4) pages.push('…');
            }
            for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) {
                pages.push(i);
            }
            if (current < total - 2) {
                if (current < total - 3) pages.push('…');
                pages.push(total);
            }
            return pages;
        };
        return (
            <div className="pagination-container">
                <button
                    className="pagination-btn"
                    onClick={() => handlePageChange(pagination.pageNo - 1)}
                    disabled={pagination.pageNo === 1 || loading}
                >
                    <ChevronLeft size={16} /> Prev
                </button>
                {getVisiblePages().map((page, i) =>
                    page === '…' ? (
                        <span key={i} className="pagination-ellipsis">
                            …
                        </span>
                    ) : (
                        <button
                            key={i}
                            className={`pagination-btn ${page === pagination.pageNo ? 'active' : ''}`}
                            onClick={() => handlePageChange(page)}
                            disabled={page === pagination.pageNo || loading}
                        >
                            {page}
                        </button>
                    )
                )}
                <button
                    className="pagination-btn"
                    onClick={() => handlePageChange(pagination.pageNo + 1)}
                    disabled={pagination.pageNo === pagination.pageCount || loading}
                >
                    Next <ChevronRight size={16} />
                </button>
            </div>
        );
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="searchResults-loading">
                    <Loader2 className="loading-spinner" size={24} />
                    <span>Searching for "<strong>{searchTerm}</strong>"…</span>
                </div>
            );
        }
        if (error) {
            return (
                <div className="searchResults-error">
                    <p>❌ {error}</p>
                    <button className="retry-btn" onClick={() => searchProducts(searchTerm, currentPage)}>
                        Try Again
                    </button>
                </div>
            );
        }
        if (hasSearched && sortedProducts.length === 0) {
            return (
                <div className="searchResults-empty">
                    <p>No products found for "<strong>{searchTerm}</strong>"</p>
                    <p className="hint">Try adjusting your filters or search terms</p>
                </div>
            );
        }
        return (
            <div className="searchResults-wrapper">
                <div className="searchResults-grid">
                    {sortedProducts.map(p => (
                        <ProductCard
                            key={p.id}
                            product={p}
                            onQuantityChange={handleQuantityChange}
                            initialQuantity={quantities[p.id] || 0}
                        />
                    ))}
                </div>
                {pagination.pageCount > 1 && (
                    <div className="searchResults-pagination-container">
                        <PaginationComponent />
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="searchResults-container">
            {/* Mobile Filter Button */}
            {isMobile && sortedProducts.length > 0 && (
                <div className="searchResults-mobile-header">
                    <div className="searchResults-result-count">
                        {pagination.totalRecordCount} {pagination.totalRecordCount === 1 ? 'result' : 'results'} for "<strong>{searchTerm}</strong>"
                    </div>
                    <button onClick={() => setShowFilters(true)} className="mobile-filter-btn">
                        <span className="filter-btn-text">Filter</span>
                    </button>
                </div>
            )}

            <div className="searchResults-content">
                {!isMobile && sortedProducts.length > 0 && (
                    <div className="filter-sidebar">{filterSidebar}</div>
                )}
                <div
                    className={`searchResults-main ${!isMobile && sortedProducts.length > 0 ? 'with-sidebar' : ''
                        }`}
                >
                    {renderContent()}
                </div>
            </div>

            {/* Mobile Filter Sidebar */}
            {isMobile && showFilters && (
                <div className="filter-mobile-overlay">
                    <div className="filter-mobile-sidebar">{filterSidebar}</div>
                </div>
            )}
        </div>
    );
};

export default SearchResults;
