'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Account from '../component/Account';
import ProductHeader from '../component/ProductHeader';
import Footer from '../component/Footer';

const AccountPage: React.FC = () => {
    return (
        <div>
            <Suspense fallback={<div>Loading...</div>}>
                <AccountPageContent />
            </Suspense>
        </div>
    );
};

// Just move your existing logic to this component
const AccountPageContent: React.FC = () => {
    const searchParams = useSearchParams();
    const section = searchParams.get('section');

    const [activeSection, setActiveSection] = useState<string>(section || 'main');

    useEffect(() => {
        if (section) {
            setActiveSection(section);
        }
    }, [section]);

    return (
        <>
            <div className="desktopOnly">
                <ProductHeader
                    accountSection={activeSection}
                    onAccountBack={() => setActiveSection('main')}
                />
            </div>

            <Account
                activeSection={activeSection}
                setActiveSection={setActiveSection}
            />
            <Footer />
        </>
    );
};

export default AccountPage;
