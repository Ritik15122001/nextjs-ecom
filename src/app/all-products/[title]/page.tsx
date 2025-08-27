// app/all-products/[title]/page.tsx
//@ts-nocheck
import React from 'react';
import AllProductsClientWrapper from '@/app/component/AllProductsClientWrapper';
import { getHomeData } from '@/app/services/api';
import ProductHeader from '@/app/component/ProductHeader';
import Footer from '@/app/component/Footer';
import { notFound } from 'next/navigation';

const createSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

// Add this function — Next.js calls it at build time 
export async function generateStaticParams() {
  const homeData = await getHomeData();

  // Retrieve all the product sections as dynamic routes
  const productSections = homeData?.products || [];

  return productSections.map((section: any) => ({
    title: createSlug(section.title),
  }));
}

const AllProductPage = async ({ params }: { params: Promise<{ title: string }> }) => {
  const resolvedParams = await params;
  const titleSlug = resolvedParams.title;

  const homeData = await getHomeData();

  const productSection = homeData?.products?.find(
    (section: any) => createSlug(section.title) === titleSlug
  );

  if (!productSection) {
    console.warn(`No section found for slug: ${titleSlug}`);
    notFound();
  }

  const products = productSection.productDetails || [];

  return (
    <div>
      <ProductHeader />
      <AllProductsClientWrapper products={products} title={productSection.title} />
      <Footer />
    </div>
  );
};

export default AllProductPage;
