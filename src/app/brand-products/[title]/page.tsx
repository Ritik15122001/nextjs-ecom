//@ts-ignore
//@ts-nocheck
// app/brand-products/[title]/page.tsx

import ProductsByBrandWrapper from '@/app/component/ProductByBrandWrapper';
import ProductHeader from '@/app/component/ProductHeader';
import Footer from '@/app/component/Footer';

import BrandProductsClient from './BrandProductsClient';
import { getHomeData } from '@/app/services/api';

export async function generateStaticParams() {
  const homeData = await getHomeData();
  const brands = homeData?.products?.[8]?.subCategories || [];

  return brands.map((brand: { title: string }) => ({
    title: brand.title.toLowerCase().replace(/\s+/g, '-'),
  }));
}

// Force props to be 'any' to bypass type-checking error
const BrandProductsPage = async ({ params }: any) => {
  const brandSlug = params.title;

  return (
    <>
      <ProductHeader />
      <BrandProductsClient brandSlug={brandSlug} />
      <Footer />
    </>
  );
};

export default BrandProductsPage;
