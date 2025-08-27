//@ts-ignore
//@ts-nocheck
import Header from "@/app/component/Header";
import Footer from "@/app/component/Footer";
import ProductPage from "@/app/component/ProductPage";
import { getProductById } from "@/app/services/api";
import ProductHeader from "@/app/component/ProductHeader";

interface PageProps {
    params: {
        id: string;
    };
}

export default async function ProductDetailPage({ params }: any) {
    const product = await getProductById(params?.id);

    if (!product) {
        return (
            <main>
                <Header />
                <div style={{ padding: "2rem", textAlign: "center" }}>
                    <h1>Product not found</h1>
                    <p>Please check the product ID and try again.</p>
                </div>
                <Footer />
            </main>
        );
    }

    return (
        <main>
            <ProductHeader />
            <ProductPage product={product} />
            <Footer />
        </main>
    );
}
