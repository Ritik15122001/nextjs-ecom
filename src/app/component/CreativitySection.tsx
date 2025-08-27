'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../context/LanguageContext';

const CreativitySection: React.FC = () => {
    const { t } = useLanguage();
    const router = useRouter();

    const products = [
        {
            id: 1,
            title: t('premiumNotebook'),
            image: 'https://nestasia.in/cdn/shop/files/Notebooks_9.jpg?v=1698828718&width=600',
            className: 'large-item',
        },
        {
            id: 4,
            title: t('colorfulPens'),
            image: 'https://craftityourself-products.s3.ap-south-1.amazonaws.com/uploads/products/1674198767993.jpg',
            className: 'small-item',
        },
        {
            id: 6,
            title: t('stationeryKit'),
            image: 'https://5.imimg.com/data5/SELLER/Default/2022/11/AU/CJ/KU/180328512/stationary-products-1528474174-3959740-jpeg.jpeg',
            className: 'small-item',
        },
        {
            id: 4,
            title: t('stickyNotes'),
            image: 'https://rukminim2.flixcart.com/image/850/1000/kl6wx3k0/post-it/8/t/q/sticky-notes-page-markers-binder-pack-250-assorted-size-notes-original-imagydgmwc3vcrbw.jpeg?q=90&crop=false',
            className: 'small-item',
        },
    ];

    const handleCategoryClick = (title: string) => {
        const searchQuery = title;
        router.push(`/search-result?q=${encodeURIComponent(searchQuery.trim())}`);
    };

    return (
        <section className="creativity-section">
            <div className="container">
                <div>
                    <h2 className="section-title">{t('essentialStationery')}</h2>
                    {/* <a href="#" className="view-all-link">
                        {t('viewAll')}
                    </a> */}
                </div>

                <div className="products-grid">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className={`product-card ${product.className}`}
                            onClick={() => handleCategoryClick(product.title)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="product-image-container">
                                <img src={product.image} alt={product.title} className="product-image" />
                            </div>
                            <div className="product-info">
                                <h3 className="product-title">{product.title}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CreativitySection;
