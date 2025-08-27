//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from 'next/navigation';

function HeroSection() {
  const { t } = useLanguage();
  const router = useRouter();

  const [isVideoOpen, setIsVideoOpen] = useState(false); // Modal state

  const handleNavigation = (path: string) => {
    router.push(path);
  };
 useEffect(() => {
    const headerElement = document.querySelector('.header');
    if (!headerElement) return;

    if (isVideoOpen) {
      headerElement.style.display = 'none';
    } else {
      headerElement.style.display = '';
    }

    // Cleanup on unmount or dependency change
    return () => {
      if (headerElement) {
        headerElement.style.display = '';
      }
    };
  }, [isVideoOpen]);


  return (
    <>
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-grid">
            {/* Main Banner */}
            <div className="main-banner">
              <div className="overlay" aria-hidden="true"></div>
              <div className="banner-content">
                <span className="banner-subtitle">{t("featured_products")}</span>
                <h2 className="banner-title">{t("best_collection")}</h2>
                <div className="banner-buttons">
                  <button
                    className="btn btn-primary"
                    onClick={() => handleNavigation('/all-products/on-sale')}
                    aria-label={t('shop_now')}
                  >
                    {t('shop_now')}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setIsVideoOpen(true)} // Open modal
                    aria-label={t("see_lookbook")}
                  >
                    <Play className="icon" aria-hidden="true" />
                    {t("see_lookbook")}
                  </button>
                </div>
              </div>
            </div>

            {/* Side Banner */}
            <div className="side-banner">
              <div className="overlay" aria-hidden="true"></div>
              <div className="banner-content">
                <span className="banner-subtitle">{t("new_collection")}</span>
                <h3 className="banner-side-title">{t("special_trending")}</h3>
                <button
                  className="btn btn-secondary"
                  onClick={() => handleNavigation('/all-products/trending/')}
                  aria-label={t("discover_now")}
                >
                  {t("discover_now")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {isVideoOpen && (
        <div className="video-modal-overlay">
          <div className="video-modal">
            <button
              className="close-btn"
              onClick={() => setIsVideoOpen(false)}
              aria-label="Close video modal"
            >
              <X size={32} />
            </button>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/Lv5URTflsqE?autoplay=1&controls=0&modestbranding=1&rel=0&showinfo=0&fs=0&disablekb=1"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}

    </>
  );
}

export default HeroSection;
