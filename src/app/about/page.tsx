// app/about/page.tsx
"use client";

import React from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import About from "../component/About";

export default function AboutPage() {
  const handleBack = () => {
    console.log("Back to Account Page");
    // Example: useRouter().push("/account");
  };

  return (
    <>

      <main>
              {/* <ProductHeader /> */}
        <About onBack={handleBack} />
              {/* <Footer /> */}
      </main>

    </>
  );
}
