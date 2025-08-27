// app/help-support/page.tsx
"use client";

import React from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import HelpSupport from "../component/HelpSupport";

export default function HelpSupportPage() {
  const handleBack = () => {
    console.log("Back to Account Page");
    // Example: useRouter().push("/account");
  };

  return (
    <>
      {/* <ProductHeader /> */}
      <main>
        <HelpSupport onBack={handleBack} />
      </main>
      {/* <Footer /> */}
    </>
  );
}
