'use client';

import React from 'react';
import ProductsByBrand from './ProductsByBrand';

const ProductsByBrandWrapper = ({ products, brand }: any) => {
    const handleBack = () => {
        window.history.back();
    };

    return <ProductsByBrand products={products} brand={brand} onBack={handleBack} />;
};

export default ProductsByBrandWrapper;
