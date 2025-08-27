import React, { Suspense } from 'react';
import SearchResultPage from './SearchResultPage';

export default function Page() {
    return (
        <Suspense fallback={<div>Loading search results...</div>}>
            <SearchResultPage />
        </Suspense>
    );
}
