//@ts-ignore
//@ts-nocheck
// components/SearchForm.tsx
import React from "react";
import { useRouter } from "next/navigation";

const SearchForm = ({
    searchQuery,
    handleSearchInputChange,
    handleSearchSubmit,
    suggestions,
    setSearchQuery,
    setSuggestions,
    t,
}) => {
    const router = useRouter();

    return (
        <form onSubmit={handleSearchSubmit} className="search-container">
            <input
                type="text"
                placeholder={t("searchPlaceholder") || 'Search...'}
                className="search-input"
                value={searchQuery}
                onChange={handleSearchInputChange}
                aria-label="Search input"
            />

            {suggestions.length > 0 && (
                <ul className="suggestion-list">
                    {suggestions.map((item, index) => (
                        <li
                            key={item.id || index}
                            onClick={() => {
                                setSearchQuery(item.name);
                                setSuggestions([]);
                                router.push(`/search-result?q=${encodeURIComponent(item.name)}`);
                            }}
                            className="suggestion-item"
                        >
                            {item.name}
                        </li>
                    ))}
                </ul>
            )}
        </form>
    );
};

export default SearchForm;
