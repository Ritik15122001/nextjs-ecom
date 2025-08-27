'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import CategoryProducts from './CategoryProduct';

interface Paging {
    pageNo: number;
    pageSize: number;
    pageCount: number;
    totalRecordCount: number;
}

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
    label?: string;
    image?: string;
    size?: string;
    deliveryTime?: string;
}

interface CategoryApiResponse {
    data: Product[];
    paging: Paging;
    category?: {
        id: number;
        name: string;
    };
}

interface CategoryProductsClientWrapperProps {
    initialData: CategoryApiResponse;
    categoryId: string;
}

const CategoryProductsClientWrapper: React.FC<CategoryProductsClientWrapperProps> = ({
    initialData,
    categoryId,
}) => {
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const [data, setData] = useState<CategoryApiResponse>(initialData);
    const [isLoading, setIsLoading] = useState(false);

    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    const sort = searchParams.get('sort') || 'Discount';
    const sortOrder = searchParams.get('sort_order') || 'ASC';

    // Optional: you can show a spinner if needed before reload
    useEffect(() => {
        // We don't fetch again here since the page is being reloaded on every navigation.
        setData(initialData);
    }, [initialData]);

    // ✅ Force full page reload on page change
    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', page.toString());
        const newUrl = `${pathname}?${params.toString()}`;
        window.location.href = newUrl; // forces a full page reload
    };

    // ✅ Force full page reload on sort change
    const handleSortChange = (sort: string, sortOrder: string = 'ASC') => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('sort', sort);
        params.set('sort_order', sortOrder);
        params.set('page', '1');
        const newUrl = `${pathname}?${params.toString()}`;
        window.location.href = newUrl;
    };

    return (
        <div className={isLoading ? 'categoryWrapper-disabled' : ''}>
            <CategoryProducts
                products={data.data}
                categoryName={data.category?.name || 'Unknown Category'}
                categoryId={categoryId}
                totalProducts={data.paging.totalRecordCount}
                currentPage={currentPage}
                totalPages={data.paging.pageCount}
                onPageChange={handlePageChange}
            />
            {isLoading && (
                <div className="categoryWrapper-loader-overlay">
                    <div className="categoryWrapper-loader-box">
                        <div className="categoryWrapper-spinner"></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CategoryProductsClientWrapper;
