'use client';
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from 'next/navigation';
const DiscountBanner: React.FC = () => {
    const router = useRouter();
    const { t } = useLanguage();
const handleClick = () => {
  router.push('/all-products/on-sale/');
};

    return (
        <div className='banner'>
            <div className='content'>
                <h2 className='title'>{t('backToSchool')}</h2>
                <div className='discount'>{t('discount25')}</div>
                <div className='tagline'>{t('allHere')}</div>
                <button className='button' onClick={handleClick}>{t('viewCollections')}</button>
            </div>
        </div>
    );
};

export default DiscountBanner;
