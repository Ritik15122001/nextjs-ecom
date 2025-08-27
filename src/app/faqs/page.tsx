// app/faqs/page.tsx
"use client";

import React from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import FAQs from "../component/FAQs";

export default function FAQsPage() {
  const handleBack = () => {
    console.log("Back to Account Page");
    // Example: useRouter().push("/account");
  };

  return (
    <>
      {/* <ProductHeader /> */}
      <main>
        <FAQs onBack={handleBack} />
      </main>
      {/* <Footer /> */}
    </>
  );
}
