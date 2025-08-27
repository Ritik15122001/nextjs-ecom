// app/my-orders/page.tsx
"use client";

import React from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import MyOrders from "../component/MyOrders";

export default function MyOrdersPage() {
  // Simple back handler (go back to Account page)
  const handleBack = () => {
    console.log("Back to Account Page");
    // Example: useRouter().push("/account");
  };

  return (
    <>
  
      <main>
        <MyOrders onBack={handleBack} />
      </main>
    
    </>
  );
}
