'use client';
import React from 'react';
import { useLanguage } from '@/app/context/LanguageContext';

interface CategoryFilterProps {
    selectedCategory: string;
    onCategorySelect: (category: string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
    selectedCategory,
    onCategorySelect,
}) => {
    const { t } = useLanguage();

    const categories = [
        'Notebooks and Diaries',
        'Files and Folders',
        'Books',
        'Pen Pencil & Eraser',
        'Art and Crafts',
        'Adhesive Stationery',
        'Gift & Return Gifts',
        'Bags and Backpacks',
        'Other Stationery Items',
    ];

    return (
        <div className="category-filter">
            {['All Categories', ...categories].map((category) => (
                <button
                    key={category}
                    className={`category-item ${selectedCategory === category ? 'active' : ''
                        }`}
                    onClick={() => onCategorySelect(category)}
                >
                    {t(category)}
                </button>
            ))}
        </div>
    );
};

export default CategoryFilter;