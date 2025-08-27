'use client';

import React, { useEffect, useState } from 'react';
import { getProductsByBrand } from '@/app/services/api';
import ProductsByBrandWrapper from '@/app/component/ProductByBrandWrapper';

interface BrandProductsClientProps {
  brandSlug: string;
}

const BrandProductsClient = ({ brandSlug }: BrandProductsClientProps) => {
  const brandName = brandSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrandProducts = async () => {
      try {
        const response = await getProductsByBrand(brandName);
        setProducts(response.data);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBrandProducts();
  }, [brandName]);

  if (loading) return <div>Loading products...</div>;
  if (!products.length) return <div>No products found for {brandName}</div>;

  return <ProductsByBrandWrapper products={products} brand={brandName} />;
};

export default BrandProductsClient;
