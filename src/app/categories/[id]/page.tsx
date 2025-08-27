// app/categories/[id]/page.tsx
import React from 'react';
import CategoryProductsClientWrapper from '@/app/component/CategoryProductsClientWrapper';
import ProductHeader from '@/app/component/ProductHeader';
import Footer from '@/app/component/Footer';
import { getCategoryProducts } from '@/app/services/api';

 const categories = [
        {
            "id": 1,
            "name": "Notebooks and Diaries",
            "description": "Notebook,  Drawing book,  Journal,  Rough copy",
            "displayImage": "Notebooks and Diaries-957494-1.Notebooks and Diaries.png",
            // "discount": "Up to 50% off"
        },
        {
            "id": 2,
            "name": "Files and Folders",
            "description": "Ring binders, Office files, Document holder",
            "displayImage": "Files and Folders-870121-2.Files and Folders.png",
            // "discount": "Up to 71% off"
        },
        {
            "id": 3,
            "name": "Books",
            "description": "Competitive books, NCERT books, UPSC books",
            "displayImage": "Books-266765-3.Books.png",
            // "discount": "Up to 12% off"
        },
        {
            "id": 4,
            "name": "Pen Pencil & Eraser",
            "description": "Gel Pen, Ball Pen, Ink Pen, Pencil, Eraser",
            "displayImage": "Pen Pencil & Eraser-71247-4.Pen Pencil & Eraser.png",
            // "discount": "Up to 70% off"
        },
        {
            "id": 5,
            "name": "Art and Crafts",
            "description": "Paints,  Brushes,  Clay,  Colors,  Stickers",
            "displayImage": "Art and Crafts-513864-5.Art and Crafts.png",
            // "discount": "Up to 50% off"
        },
        {
            "id": 6,
            "name": "Adhesive Stationery",
            "description": "Scale, Colors",
            "displayImage": "Adhesive Stationery-165700-6.Adhesive Stationery.png",
            // "discount": "Up to 52% off"
        },
        {
            "id": 15,
            "name": "Gift & Return Gift",
            "description": null,
            "displayImage": "Gift & Return Gift-725865-7.Gift.png",
            // "discount": "Up to 57% off"
        },
        {
            "id": 8,
            "name": "Bags and Backpacks",
            "description": "School Bags, pouches etc",
            "displayImage": "Bags and Backpacks-366943-8.Bags and Backpacks.png",
            // "discount": "Up to 52% off"
        },
        {
            "id": 7,
            "name": "Other Stationery Items",
            "description": "Lunch box, School bag, Water bottle",
            "displayImage": "Other Stationery Items-46984-9.other stationery items.png",
            // "discount": "Up to 69% off"
        },
        {
            "id": 11,
            "name": "Lunch box",
            "description": "Lunch box, Tiffin",
            "displayImage": "Lunch box-909471-10.Lunch box.png",
            // "discount": "Up to 50% off"
        },
        {
            "id": 12,
            "name": "Geometry Boxes & Pouch",
            "description": "Pen and Pencil box, Pouch, Unicorn pouch, Unicorn geometry box",
            "displayImage": "Geometry Boxes & Pouch-746756-11.Geometry Boxes & Pouch.png",
            // "discount": "Up to 67% off"
        },
        {
            "id": 13,
            "name": "Party Time Essentials",
            "description": "Balloons, Banner, Decoration items",
            "displayImage": "Party Time Essentials-513018-12.Party Items Essentials.png",
            "discount": "Up to 65% off"
        },
        {
            "id": 14,
            "name": "Math & Art Tools",
            "description": "Scale, compass, chart paper container, french curve",
            "displayImage": "Math & Art Tools-365962-13.Math & Art Tools.png",
            // "discount": "Up to 38% off"
        },
        {
            "id": 10,
            "name": "Educational Toys",
            "description": null,
            "displayImage": "Educational Toys-396953-14.Educational Toys.png",
            // "discount": "Up to 70% off"
        },
        {
            "id": 16,
            "name": "Office Stationery",
            "description": null,
            "displayImage": "Office Stationery-914362-15.Office Stationery.png",
            // "discount": "Up to 62% off"
        },
        {
            "id": 22,
            "name": "Sports Items",
            "description": null,
            "displayImage": "Sports-551614-13034.jpg",
            // "discount": "Up to 65% off"
        },
        {
            "id": 17,
            "name": "Water Bottles & Sippers",
            "description": "Water bottle, motivational bottle, Sippers, Coffee mugs, Temperature  bottle",
            "displayImage": "Water Bottles & Sippers-408932-16.Water Bottles & Sippers.png",
            // "discount": "Up to 62% off"
        },
        {
            "id": 19,
            "name": "NCERT BOOKS",
            "description": null,
            "displayImage": "NCERT BOOKS-842430-NCERT BOOKS.png",
            // "discount": "Up to 65% off"
        },
        {
            "id": 20,
            "name": "Religious Book",
            "description": null,
            "displayImage": "Religious Book-133899-18.Religious Book.png",
            // "discount": null
        }
    ];
export function generateStaticParams() {
  return categories.map(cat => ({
    id: cat.id.toString(),
  }));
}

const getCategoryById = (id: string) => {
  return categories.find(cat => cat.id.toString() === id);
};

const CategoryProductPage = async ({
  params,
  searchParams,
}: {
  params: Promise<any>;       // Force params as any Promise
  searchParams: Promise<any>; // Force searchParams as any Promise
}) => {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const id = resolvedParams.id;
  const page = resolvedSearchParams?.page;
  const sort = resolvedSearchParams?.sort || 'Discount';
  const sortOrder = resolvedSearchParams?.sort_order || 'ASC';

  const currentCategory = getCategoryById(id);

  if (!currentCategory) {
    return (
      <div className="category-page">
        <ProductHeader />
        <div className="category-container">
          <div className="category-wrapper">
            <div className="no-results">
              <p>Category not found</p>
              <p>The requested category does not exist.</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  try {
    const apiResponse = await getCategoryProducts(id, page, sort, sortOrder);

    const enhancedResponse = {
      ...apiResponse,
      category: {
        id: currentCategory.id,
        name: currentCategory.name,
        description: currentCategory.description,
        discount: currentCategory.discount,
      },
    };

    return (
      <div className="category-page">
        <ProductHeader />
        <CategoryProductsClientWrapper initialData={enhancedResponse} categoryId={id} />
        <Footer />
      </div>
    );
  } catch (error) {
    console.error('Error loading category products:', error);
    return (
      <div className="category-page">
        <ProductHeader />
        <div className="category-container">
          <div className="category-wrapper">
            <div className="no-results">
              <p>Error loading products</p>
              <p>Please try again later.</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }
};

export default CategoryProductPage;
