//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Filter, X, ChevronDown, Star, RotateCcw, ChevronLeft } from 'lucide-react';

export interface FilterOptions {
    priceRange?: { min: number; max: number };
    ratings?: number[];
    sortOptions?: { value: string; label: string }[];
    customFilters?: { [key: string]: string[] };
}

export interface ActiveFilters {
    priceMin?: number;
    priceMax?: number;
    rating?: number;
    sort?: string;
    sortOrder?: 'ASC' | 'DESC';
    customFilters?: { [key: string]: string };
}

interface FilterComponentProps {
    isOpen: boolean;
    onClose: () => void;
    filterOptions: FilterOptions;
    activeFilters: ActiveFilters;
    onFiltersChange: (filters: ActiveFilters) => void;
    onApplyFilters: () => void;
    className?: string;
    isMobile?: boolean;
}

// Simple debounce
const useDebounce = (value, delay) => {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debounced;
};

const FilterComponent: React.FC<FilterComponentProps> = ({
    isOpen,
    onClose,
    filterOptions,
    activeFilters,
    onFiltersChange,
    onApplyFilters,
    className = '',
    isMobile = false,
}) => {
    const [localFilters, setLocalFilters] = useState<ActiveFilters>(activeFilters);

    // ✅ all sections expanded by default
    const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
        price: true,
        rating: true,
        sort: true,
    });

    // Keep raw strings for inputs
    const [priceInputs, setPriceInputs] = useState({
        min: '',
        max: '',
    });

    // Only reset inputs when the filter modal opens fresh
    useEffect(() => {
        if (isOpen) {
            setLocalFilters(activeFilters);
            setPriceInputs({
                min: activeFilters.priceMin != null ? String(activeFilters.priceMin) : '',
                max: activeFilters.priceMax != null ? String(activeFilters.priceMax) : '',
            });
        }
    }, [isOpen]);

    useEffect(() => {
        setLocalFilters(activeFilters);
        setPriceInputs({
            min:
                activeFilters.priceMin !== undefined && activeFilters.priceMin !== null
                    ? activeFilters.priceMin.toString()
                    : '',
            max:
                activeFilters.priceMax !== undefined && activeFilters.priceMax !== null
                    ? activeFilters.priceMax.toString()
                    : '',
        });
    }, [activeFilters]);

    const handleFilterChange = (key: keyof ActiveFilters, value: any) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);
        if (!isMobile) {
            onFiltersChange(newFilters);
        }
    };

    const handlePriceInputChange = (type: 'min' | 'max', value: string) => {
        // Allow anything the user types
        setPriceInputs((prev) => ({
            ...prev,
            [type]: value,
        }));
    };

    // Debounce parsing and filter update for desktop live filtering
    const debouncedPriceInputs = useDebounce(priceInputs, 500);

    useEffect(() => {
        if (!isMobile) {
            // Parse debounced values
            const parsedMin = debouncedPriceInputs.min ? parseFloat(debouncedPriceInputs.min) : undefined;
            const parsedMax = debouncedPriceInputs.max ? parseFloat(debouncedPriceInputs.max) : undefined;
            const newFilters = { ...localFilters, priceMin: parsedMin, priceMax: parsedMax };
            setLocalFilters(newFilters);
            onFiltersChange(newFilters);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedPriceInputs]);

    const clearAllFilters = () => {
        const clearedFilters: ActiveFilters = {
            sort: 'original',
            sortOrder: 'ASC',
        };
        setLocalFilters(clearedFilters);
        setPriceInputs({ min: '', max: '' });
        onFiltersChange(clearedFilters);
    };

    const applyFilters = () => {
        const parsedFilters = {
            ...localFilters,
            priceMin: priceInputs.min ? parseFloat(priceInputs.min) : undefined,
            priceMax: priceInputs.max ? parseFloat(priceInputs.max) : undefined,
        };
        onFiltersChange(parsedFilters);
        onApplyFilters();
        if (isMobile) {
            onClose();
        }
    };

    const toggleSection = (section: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    const renderStars = (rating: number) => (
        <div className="filter-stars">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={14} className={star <= rating ? 'filter-star-filled' : 'filter-star-empty'} />
            ))}
        </div>
    );

    const hasActiveFilters = () => {
        return (
            localFilters.priceMin !== undefined ||
            localFilters.priceMax !== undefined ||
            localFilters.rating !== undefined ||
            (localFilters.sort && localFilters.sort !== 'original') ||
            (localFilters.customFilters && Object.keys(localFilters.customFilters).length > 0)
        );
    };

    const getActiveFiltersCount = () => {
        let count = 0;
        if (localFilters.priceMin !== undefined || localFilters.priceMax !== undefined) count++;
        if (localFilters.rating !== undefined) count++;
        if (localFilters.sort && localFilters.sort !== 'original') count++;
        if (localFilters.customFilters) {
            count += Object.values(localFilters.customFilters).filter((v) => v).length;
        }
        return count;
    };

    if (!isOpen) return null;

    const FilterContent = () => (
        <div className={`filter-content ${className}`}>
            <div className="filter-header">
                <div className="filter-title-section">
                    {isMobile && (
                        <button onClick={onClose} className="filter-back-btn" aria-label="Back to previous">
                            <ChevronLeft size={20} />
                        </button>
                    )}
                    <Filter size={20} />
                    <h3>Filters</h3>
                    {/* {hasActiveFilters() && <span className="filter-count-badge">{getActiveFiltersCount()}</span>} */}
                </div>
                <div className="filter-header-actions">
                    {hasActiveFilters() && (
                        <button onClick={clearAllFilters} className="filter-clear-btn">
                            <RotateCcw size={16} />
                            {!isMobile && 'Clear All'}
                        </button>
                    )}
                    {!isMobile && (
                        <button onClick={onClose} className="filter-close-btn" aria-label="Close filter panel">
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            <div className="filter-body">
                {/* Price Range */}
                {filterOptions.priceRange && (
                    <div className="filter-section">
                        <button className="filter-section-header" onClick={() => toggleSection('price')} aria-expanded={expandedSections.price}>
                            <span>Price Range</span>
                            <ChevronDown className={`filter-chevron ${expandedSections.price ? 'expanded' : ''}`} />
                        </button>
                        {expandedSections.price && (
                            <div className="filter-section-content">
                                <div className="filter-price-inputs">
                                    <div className="filter-price-input-group">
                                        <label htmlFor="price-min">Min Price</label>
                                        <input
                                            type="text"
                                            id="price-min"
                                            placeholder={filterOptions.priceRange.min.toString()}
                                            value={priceInputs.min}
                                            onChange={(e) => handlePriceInputChange('min', e.target.value)}
                                            className="filter-price-input"
                                            inputMode="decimal"
                                        />
                                    </div>
                                    <div className="filter-price-separator">to</div>
                                    <div className="filter-price-input-group">
                                        <label htmlFor="price-max">Max Price</label>
                                        <input
                                            type="text"
                                            id="price-max"
                                            placeholder={filterOptions.priceRange.max.toString()}
                                            value={priceInputs.max}
                                            onChange={(e) => handlePriceInputChange('max', e.target.value)}
                                            className="filter-price-input"
                                            inputMode="decimal"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Rating */}
                {filterOptions.ratings && filterOptions.ratings.length > 0 && (
                    <div className="filter-section">
                        <button className="filter-section-header" onClick={() => toggleSection('rating')} aria-expanded={expandedSections.rating}>
                            <span>Customer Rating</span>
                            <ChevronDown className={`filter-chevron ${expandedSections.rating ? 'expanded' : ''}`} />
                        </button>
                        {expandedSections.rating && (
                            <div className="filter-section-content">
                                <div className="filter-ratings">
                                    <label className="filter-rating-label">
                                        <input
                                            type="radio"
                                            name="rating"
                                            value=""
                                            checked={!localFilters.rating}
                                            onChange={() => handleFilterChange('rating', undefined)}
                                            className="filter-radio"
                                        />
                                        <span className="filter-radio-text">All Ratings</span>
                                    </label>
                                    {filterOptions.ratings.map((rating) => (
                                        <label key={rating} className="filter-rating-label">
                                            <input
                                                type="radio"
                                                name="rating"
                                                value={rating}
                                                checked={localFilters.rating === rating}
                                                onChange={(e) => handleFilterChange('rating', Number(e.target.value))}
                                                className="filter-radio"
                                            />
                                            <div className="filter-rating-content">
                                                {renderStars(rating)}
                                                <span>& Up</span>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Sort Options */}
                {filterOptions.sortOptions && filterOptions.sortOptions.length > 0 && (
                    <div className="filter-section">
                        <button className="filter-section-header" onClick={() => toggleSection('sort')} aria-expanded={expandedSections.sort}>
                            <span>Sort By</span>
                            <ChevronDown className={`filter-chevron ${expandedSections.sort ? 'expanded' : ''}`} />
                        </button>
                        {expandedSections.sort && (
                            <div className="filter-section-content">
                                <div className="filter-sort-options">
                                    {filterOptions.sortOptions.map((option) => (
                                        <label key={option.value} className="filter-radio-label">
                                            <input
                                                type="radio"
                                                name="sort"
                                                value={option.value}
                                                checked={localFilters.sort === option.value}
                                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                                className="filter-radio"
                                            />
                                            <span className="filter-radio-text">{option.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {isMobile && (
                <div className="filter-footer">
                    <div className="filter-footer-buttons">
                        <button onClick={clearAllFilters} className="filter-clear-all-btn">
                            Clear All
                        </button>
                        <button onClick={applyFilters} className="filter-apply-btn">
                            Apply Filters
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    if (isMobile) {
        return (
            <div className="filter-mobile-overlay">
                <div className="filter-mobile-sidebar">
                    <FilterContent />
                </div>
            </div>
        );
    }

    return (
        <div className="filter-sidebar">
            <FilterContent />
        </div>
    );
};

export default FilterComponent;
