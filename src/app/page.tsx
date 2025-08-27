// page.js (Server Component)
"use client";
import Head from 'next/head';
import Header from './component/Header';
import Footer from './component/Footer';
import HomeContent from './component/MainContent';
// import dynamic from 'next/dynamic';
// const HomeContent = dynamic(() => import('./component/MainContent'), { ssr: true });


// This is a Server Component - no "use client" directive
export default function Home() {
  return (
    <>
      <Head>
        <title>Your NoteBook - Online Stationery Store</title>
        <meta name="description" content="Buy notebooks, pens, and stationery essentials at Your NoteBook. Fast shipping and the best selection online." />
        <meta name="keywords" content="stationery, notebooks, pens, office supplies, art materials, online store" />
        <meta name="author" content="Your NoteBook Team" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:title" content="Your NoteBook - Online Stationery Store" />
        <meta property="og:description" content="Buy notebooks, pens, and stationery essentials at Your NoteBook." />
        <meta property="og:image" content="/logo.jpeg" />
        <meta property="og:url" content="https://yourdomain.com" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Your NoteBook - Online Stationery Store" />
        <meta name="twitter:description" content="Buy notebooks, pens, and stationery essentials at Your NoteBook." />
        <meta name="twitter:image" content="/logo.jpeg" />
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
      </Head>

      <div className="container no-pull-refresh">
        <main className="main">
          <Header />
          <HomeContent />
        </main>
        <Footer />
      </div>
    </>
  );
}