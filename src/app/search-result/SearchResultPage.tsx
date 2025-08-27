//@ts-ignore
//@ts-nocheck
'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SearchResults from '../component/SearchResults';
import Header from '../component/Header';
import Footer from '../component/Footer';
import ProductHeader from '../component/ProductHeader';

const SearchResultPage = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const query = searchParams.get('q') || '';
        setSearchQuery(query);
    }, [searchParams]);

    const handleBack = () => {
        router.back();
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        router.push(`/search-result?q=${encodeURIComponent(query)}`);
    };

    return (
        <>
            <ProductHeader />
            <SearchResults
                searchQuery={searchQuery}
                onBack={handleBack}
                onSearchChange={handleSearchChange}
            />
            <Footer />
        </>
    );
};

export default SearchResultPage;
