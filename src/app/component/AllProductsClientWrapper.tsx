'use client';

import React from 'react';
import AllProducts from './AllProducts';

const AllProductsClientWrapper = ({ products, title }: any) => {
    const handleBack = () => {
        window.history.back();
    };

    // Remove .productDetails since products already contains the productDetails array
    return <AllProducts products={products} title={title} onBack={handleBack} />;
};

export default AllProductsClientWrapper;
