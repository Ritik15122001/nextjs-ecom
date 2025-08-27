// app/my-address/page.tsx
"use client";

import React from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import MyAddress from "../component/MyAddress";

export default function MyAddressPage() {
  const handleBack = () => {
    console.log("Back to Account Page");
    // Example: useRouter().push("/account");
  };

  return (
    <>
      {/* <ProductHeader /> */}
      <main>
        <MyAddress onBack={handleBack} />
      </main>
      {/* <Footer /> */}
    </>
  );
}
