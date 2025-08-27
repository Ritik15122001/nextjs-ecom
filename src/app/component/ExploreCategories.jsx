'use client'
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const ExploreCategories = ({ categories }) => {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isPaused, setIsPaused] = useState(false); // 🔹 NEW: pause state
  const scrollContainerRef = useRef(null);
  const categoriesToShowMobile = 9;
  const router = useRouter();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const checkScrollPosition = () => {
      if (scrollContainerRef.current && !isMobile) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        setCanScrollLeft(scrollLeft > 5);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
      }
    };

    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer && !isMobile) {
      scrollContainer.addEventListener('scroll', checkScrollPosition);
      setTimeout(checkScrollPosition, 200);
      return () => scrollContainer.removeEventListener('scroll', checkScrollPosition);
    }
  }, [categories, isMobile]);

  const handleCategoryClick = (category) => {
    router.push(`/categories/${category.id}`);
  };

  const handleViewAll = () => {
    setShowAllCategories(!showAllCategories);
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -280,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 280,
        behavior: 'smooth'
      });
    }
  };

  // 🔹 Auto-scroll effect (pauses if isPaused is true)
  useEffect(() => {
    if (isMobile || !scrollContainerRef.current || isPaused) return;

    const interval = setInterval(() => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;

        if (scrollLeft >= scrollWidth - clientWidth - 5) {
          scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollContainerRef.current.scrollBy({ left: 280, behavior: 'smooth' });
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isMobile, categories, isPaused]); // added isPaused dependency

  const displayedCategories = isMobile && !showAllCategories
    ? categories.slice(0, categoriesToShowMobile)
    : categories;

  return (
    <section className="explore-section">
      <div className="explore-container">
        <h2 className="section-title">
          <span className="title-decoration"></span>
          Shop by category
          <span className="title-decoration"></span>
        </h2>

        <div className="categories-container">
          {!isMobile && (
            <div className="desktop-scroll-wrapper">
              <button
                className={`scroll-nav-btn scroll-btn-left ${!canScrollLeft ? 'disabled' : ''}`}
                onClick={scrollLeft}
                disabled={!canScrollLeft}
                aria-label="Scroll left"
              >
                <svg width="24" height="24" viewBox="0 0 24 24"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>

              <div className="categories-horizontal" ref={scrollContainerRef}>
                {displayedCategories?.map((category) => (
                  <div
                    key={category.id}
                    className="category-card"
                    onClick={() => handleCategoryClick(category)}
                    onMouseEnter={() => setIsPaused(true)}  // 🔹 Stop auto-scroll
                    onMouseLeave={() => setIsPaused(false)} // 🔹 Resume auto-scroll
                  >
                    <div className="image-container">
                      <div className="image-overlay"></div>
                      <img
                        src={`https://yournotebookprod.blob.core.windows.net/assets/category/wcdn/${category.displayImage}`}
                        alt={category.name}
                        className="category-image"
                        loading="lazy"
                      />
                    </div>
                    <div className="category-info">
                      <p className="category-name">{category.name}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                className={`scroll-nav-btn scroll-btn-right ${!canScrollRight ? 'disabled' : ''}`}
                onClick={scrollRight}
                disabled={!canScrollRight}
                aria-label="Scroll right"
              >
                <svg width="24" height="24" viewBox="0 0 24 24"><path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          )}

          {isMobile && (
            <div className="categories-grid">
              {displayedCategories?.map((category) => (
                <div
                  key={category.id}
                  className="category-card"
                  onClick={() => handleCategoryClick(category)}
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  <div className="image-container">
                    <div className="image-overlay"></div>
                    <img
                      src={`https://yournotebookprod.blob.core.windows.net/assets/category/wcdn/${category.displayImage}`}
                      alt={category.name}
                      className="category-image"
                      loading="lazy"
                    />
                  </div>
                  <div className="category-info">
                    <p className="category-name">{category.name}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {isMobile && (
          <button className="view-all-button" onClick={handleViewAll}>
            {showAllCategories ? 'Show Less' : 'View All Categories'}
            <svg width="16" height="16" viewBox="0 0 16 16"><path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z" /></svg>
          </button>
        )}
      </div>
    </section>
  );
};

export default ExploreCategories;
