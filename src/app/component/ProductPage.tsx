//@ts-ignore
//@ts-nocheck
'use client';
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Share2, X } from 'lucide-react';
import CartSidebar from './Common/CartSideBar';
import Snackbar from './Common/Snackbar';
import StarRating from './Common/StarRating'; // Import StarRating component
import { useCart } from '../context/CartContext';
import { addProductToCart, getProductById, updateProductInCart } from '../services/api';
import ViewCartBanner from './Common/ViewCartBanner';
import ProductsSection from './ProductSection';

interface ProductAttribute {
    name: string;
    description: string;
}

interface ProductVariant {
    type: string;
    data: Array<{
        id: number;
        name: string;
        inStock: boolean;
    }>;
}

interface ProductPageProps {
    product?: {
        id: number;
        code: string;
        cid: number;
        name: string;
        category: string;
        shortDescription: string;
        longDescription: string;
        unitPrice: number;
        discount: string;
        discountedPrice: number;
        avgRating: number | null;
        totalRating: number;
        inStock: boolean;
        minLimit: number;
        maxLimit: number;
        freeDeliveryMinCartValue: number;
        deliveryCharges: number;
        isReplacable: boolean | null;
        isReturnable: boolean | null;
        replaceDescription: string | null;
        returnDescription: string | null;
        displayImage: string;
        isGift: boolean;
        note: string | null;
        gallery: string[];
        view: number;
        attributes: ProductAttribute[];
        offers: any;
        otherProducts: any;
        varients: ProductVariant[];
    };
}

const ProductPage: React.FC<ProductPageProps> = ({ product: initialProduct }) => {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [isInCart, setIsInCart] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [product, setProduct] = useState(initialProduct);
    const [isLoading, setIsLoading] = useState(false);
    const [showNotify, setShowNotify] = useState(false);
    const [email, setEmail] = useState('');
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [selectedVariantId, setSelectedVariantId] = useState(null);

    // const handleVariantSelect = (id) => {
    //     setSelectedVariantId(id)
    //     // any other logic...
    // }
    // Snackbar state
    const [snackbar, setSnackbar] = useState({
        isVisible: false,
        message: '',
        type: 'info' as 'success' | 'error' | 'warning' | 'info'
    });

    // Use the cart context
    const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
    const { getTotalItems, getTotalAmount, showCartBanner, setShowCartBanner } = useCart();

    // Check if product is already in cart and set initial quantity
    useEffect(() => {
        const itemInCart = cartItems.find(item => item.id === product?.id);
        if (itemInCart) {
            setIsInCart(true);
            setQuantity(itemInCart.quantity);
        } else {
            setIsInCart(false);
            setQuantity(1);
        }
    }, [cartItems, product?.id]);

    const handleNotify = async (e: React.MouseEvent) => {
        e.stopPropagation();
        // Add your notification logic here
        showSnackbar('We will notify you when this product is back in stock!', 'info');
        setShowNotify(false);
        setEmail('');
    };

    const handleViewCartClick = () => {
        // Navigate to cart page or open cart modal
        // You can add your cart navigation logic here
        console.log('Navigate to cart');
    };

    const handleVariantSelect = async (variantId: number) => {
        setSelectedVariantId(variantId)
        if (variantId === product?.id) return; // Don't fetch if same variant is selected

        setIsLoading(true);
        try {
            const variantProduct = await getProductById(`${variantId}`);
            if (!variantProduct) throw new Error('Failed to fetch variant');
            setProduct(variantProduct);
            setSelectedImageIndex(0); // Reset image selection
        } catch (error) {
            console.error('Error fetching variant:', error);
            showSnackbar('Failed to load variant. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    // Share functionality
    const handleShare = (platform: string) => {
        const currentUrl = window.location.href;
        const shareText = `Check out this amazing product: ${product?.name} - ₹${product?.discountedPrice}`;
        const encodedText = encodeURIComponent(shareText);
        const encodedUrl = encodeURIComponent(currentUrl);

        let shareUrl = '';

        switch (platform) {
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
                break;
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
                break;
            case 'telegram':
                shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
                break;
            case 'instagram':
                // Instagram doesn't support direct URL sharing, so we'll copy the link
                navigator.clipboard.writeText(currentUrl);
                showSnackbar('Link copied! You can paste it in your Instagram story or post.', 'info');
                setIsShareModalOpen(false);
                return;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
                break;
            case 'copy':
                navigator.clipboard.writeText(currentUrl);
                showSnackbar('Link copied to clipboard!', 'success');
                setIsShareModalOpen(false);
                return;
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'noopener,noreferrer');
            setIsShareModalOpen(false);
        }
    };

    // If no product data, show loading or error state
    if (!product) {
        return (
            <div className="product-page">
                <div className="text-center py-8">
                    <p>Product not found</p>
                </div>
            </div>
        );
    }

    // Create image URLs using the Azure Blob Storage URL structure
    const baseImageUrl = 'https://yournotebookprod.blob.core.windows.net/';

    const productImages = [
        `${baseImageUrl}${product?.displayImage}`,
        ...(product?.gallery?.map(img => `${baseImageUrl}${img}`) || [])
    ].filter((img, index, self) =>
        // Remove duplicates (in case displayImage is also in gallery)
        index === self.findIndex((t) => t === img)
    );

    // Calculate discount percentage if not already provided
    const discountPercentage = product.discount ?
        parseInt(product.discount.replace('%', '').replace(' off', '')) :
        Math.round(((product.unitPrice - product.discountedPrice) / product.unitPrice) * 100);

    // Get delivery time based on free delivery threshold
    const deliveryTime = product.discountedPrice >= product.freeDeliveryMinCartValue ? 'FREE DELIVERY' : `₹${product.deliveryCharges} DELIVERY`;

    // Clean HTML from description
    const cleanDescription = (
        product.longDescription?.replace(/<[^>]*>/g, '').replace(/^Product Description:\s*/, '')
        || product.shortDescription
    );


    // console.log("cleanDescription-->", cleanDescription)

    // Handle description truncation
    const shouldTruncate = cleanDescription && cleanDescription.length > 250;
    const displayDescription = shouldTruncate && !isDescriptionExpanded
        ? cleanDescription.substring(0, 250) + '...'
        : cleanDescription;

    // Get product attributes for display
    const sizeAttribute = product.attributes?.find(attr => attr.name.toLowerCase().includes('size'));
    const colorAttribute = product.attributes?.find(attr => attr.name.toLowerCase().includes('color'));
    const materialAttribute = product.attributes?.find(attr => attr.name.toLowerCase().includes('material'));

    // Show snackbar function
    const showSnackbar = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        setSnackbar({
            isVisible: true,
            message,
            type
        });
    };

    // Hide snackbar function
    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, isVisible: false }));
    };

    const handleAddToCart = async () => {
        if (!product.inStock) return;

        setIsUpdating(true);

        const newCartItem = {
            id: product.id,
            name: product.name,
            category: product.category,
            quantity: quantity,
            price: product.discountedPrice,
            originalPrice: product.unitPrice,
            image: productImages[0],
            maxLimit: product.maxLimit,
            minLimit: product.minLimit,
            discount: product.discount,
            size: sizeAttribute?.description
        };

        addToCart(newCartItem);
        setIsInCart(true);

        try {
            await addProductToCart(product.id, quantity);
            showSnackbar('Product added to cart successfully!', 'success');
        } catch (err) {
            console.error("Backend cart sync failed:", err);
            showSnackbar('Failed to add product to cart. Please try again.', 'error');
        }

        setIsUpdating(false);
    };

    const handleQuantityChange = async (change: number) => {
        if (!product.inStock || isUpdating) return;

        const newQuantity = quantity + change;

        // If quantity becomes 0 or less, remove from cart
        if (newQuantity <= 0) {
            setIsUpdating(true);

            try {
                await updateProductInCart(product.id, 0); // Optional: if backend needs 0 to remove item
                removeFromCart(product.id);
                setIsInCart(false);
                showSnackbar('Product removed from cart.', 'info');
                window.location.reload()
            } catch (err) {
                console.error("Failed to remove product from cart:", err);
                showSnackbar('Failed to remove product. Please try again.', 'error');
            }

            setIsUpdating(false);
            return;
        }

        // Check limits
        if (newQuantity < product.minLimit || newQuantity > product.maxLimit) {
            return;
        }

        const previousQuantity = quantity;
        setIsUpdating(true);

        // Optimistically update the quantity
        setQuantity(newQuantity);
        updateQuantity(product.id, newQuantity);

        try {
            await updateProductInCart(product.id, newQuantity);
            showSnackbar('Quantity updated successfully!', 'success');
        } catch (err) {
            console.error("Failed to update quantity:", err);

            // Revert the quantity on error
            setQuantity(previousQuantity);
            updateQuantity(product.id, previousQuantity);
            showSnackbar('Requested quantity could not be fulfilled due to huge demand.', 'error');
        }

        setIsUpdating(false);
    };

    const handleImageSelect = (index: number) => {
        setSelectedImageIndex(index);
    };

    const toggleDescriptionExpansion = () => {
        setIsDescriptionExpanded(!isDescriptionExpanded);
    };

    const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
        updateQuantity(itemId, newQuantity);
    };

    const handleRemoveItem = (itemId: number) => {
        removeFromCart(itemId);
    };

    return (
        <div className="product-page">
            <div className="product-container">
                {/* Product Images */}
                <div className="product-images">
                    <div className="main-image">
                        <img
                            src={productImages[selectedImageIndex]}
                            alt={product.name}
                            width={500}
                            height={500}
                            className="main-product-image"
                        />
                        {/* Share Button */}
                        <button
                            className="share-button"
                            onClick={() => setIsShareModalOpen(true)}
                            title="Share this product"
                        >
                            <Share2 size={20} />
                        </button>
                    </div>

                    {productImages.length > 1 && (
                        <div className="thumbnail-container">
                            <div className="thumbnails">
                                {productImages.map((image, index) => (
                                    <button
                                        key={index}
                                        className={`thumbnail ${index === selectedImageIndex ? 'active' : ''}`}
                                        onClick={() => handleImageSelect(index)}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} view ${index + 1}`}
                                            width={80}
                                            height={80}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Product Details */}
                <div className="product-details">
                    {/* Stock Status */}
                    <div className={`stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                        {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
                    </div>

                    <h1 className="product-title">{product.name}</h1>

                    {/* Rating Section */}
                    {product.avgRating !== null && (
                        <div className="rating-section">
                            <div className="rating-display">
                                <StarRating rating={product.avgRating} />
                                <span className="rating-text">
                                    {product.avgRating.toFixed(1)}
                                </span>
                                {product.totalRating > 0 && (
                                    <span className="rating-count">
                                        ({product.totalRating} {product.totalRating === 1 ? 'review' : 'reviews'})
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Pricing */}
                    <div className="pricing">
                        <span className="current-price">₹{product.discountedPrice.toFixed(2)}</span>
                        <span className="original-price">MRP ₹{product.unitPrice.toFixed(2)}</span>
                        {discountPercentage > 0 && (
                            <span className="discount-badge">{discountPercentage}% OFF</span>
                        )}
                    </div>
                    <p className="tax-info">(Inclusive of all taxes)</p>

                    {/* Action Buttons */}
                    <div className="action-buttons">
                        {!isInCart ? (
                            product.inStock ? (
                                <button
                                    className={`add-to-cart-btn ${isUpdating ? 'updating' : ''}`}
                                    onClick={handleAddToCart}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Adding...' : 'Add to Cart'}
                                </button>
                            ) : (
                                <button
                                    className="notify-me-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowNotify(true);
                                    }}
                                >
                                    Notify Me
                                </button>
                            )
                        ) : (
                            <div className="quantity-controls">
                                <button
                                    className="quantity-btn"
                                    onClick={() => handleQuantityChange(-1)}
                                    disabled={isUpdating || quantity <= 0}
                                >
                                    <Minus size={22} />
                                </button>
                                <span className="quantity-display">{quantity}</span>
                                <button
                                    className="quantity-btn"
                                    onClick={() => handleQuantityChange(1)}
                                    disabled={isUpdating || quantity >= product.maxLimit}
                                >
                                    <Plus size={22} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Color Variants */}
                    {product.varients && product.varients.length > 0 && (
                        <div className="variants-section">
                            {product.varients.map((variant, index) => (
                                <div key={index} className="variant-group">
                                    <h4 className="variant-title">{variant.type}:</h4>
                                    <div className="variant-options">
                                        {variant.data.map((option) => (
                                            <button
                                                key={option.id}
                                                className={`variant-option 
                                ${!option.inStock ? 'out-of-stock' : ''} 
                                ${selectedVariantId === option.id ? 'active-variant' : ''}`}
                                                style={variant.type === 'Color' ? { backgroundColor: option.name } : {}}
                                                title={option.inStock ? option.name : 'Out of Stock'}
                                                onClick={() => handleVariantSelect(option.id)}
                                                disabled={!option.inStock || isLoading}
                                            >
                                                {variant.type !== 'Color' && option.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Delivery Info */}
                    {/* <div className="delivery-info">
                        <p>Free delivery on orders above ₹{product.freeDeliveryMinCartValue}</p>
                        {product.deliveryCharges > 0 && (
                            <p>Delivery charges: ₹{product.deliveryCharges}</p>
                        )}
                    </div> */}

                    {/* Return/Replace Info */}
                    {(product.isReturnable || product.isReplacable) && (
                        <div className="policy-info">
                            {product.isReturnable && <p>✓ Returnable</p>}
                            {product.isReplacable && <p>✓ Replaceable</p>}
                        </div>
                    )}

                    <div className="product-details-section">
                        <h3 className="section-title">Product Details</h3>
                        <div className="product-details-content">
                            {/* Rating Detail Row */}
                            {/* {product.avgRating !== null && (
                            <div className="detail-row">
                                <div className="detail-label">Customer Rating</div>
                                <div className="detail-value">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <StarRating rating={product.avgRating} />
                                        <span>{product.avgRating.toFixed(1)} out of 5</span>
                                    </div>
                                </div>
                            </div>
                        )} */}

                            {/* Product Attributes */}
                            {product.attributes?.map((attribute, index) => (
                                <div key={index} className="detail-row">
                                    <div className="detail-label">{attribute.name}</div>
                                    <div className="detail-value">{attribute.description}</div>
                                </div>
                            ))}

                            {/* Category */}
                            <div className="detail-row">
                                <div className="detail-label">Category</div>
                                <div className="detail-value">{product.category}</div>
                            </div>
                        </div>
                    </div>
                    <div className="about-item-section">
                        <h3 className="section-title">About this item:</h3>
                        <div className="about-content">
                            <p>{cleanDescription}</p>
                        </div>
                    </div>

                    {/* Refund & Cancellation Policy */}
                    <div className="policy-section">
                        <h3 className="section-title">
                            <span className="policy-icon">🔄</span>
                            Refund & Cancellation policy
                        </h3>
                        <div className="policy-content">
                            <p>
                                We have a "no questions asked return and refund policy" if product is unused.
                                Orders cannot be cancelled once packed for delivery. You can cancel the order
                                at the time of delivery.
                            </p>
                        </div>
                    </div>
                </div>


            </div>

            {/* Share Modal */}
            {isShareModalOpen && (
                <div className="share-modal-overlay" onClick={() => setIsShareModalOpen(false)}>
                    <div className="share-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="share-modal-header">
                            <h3>Share Modal</h3>
                            <button
                                className="close-modal-btn"
                                onClick={() => setIsShareModalOpen(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="share-content">
                            <p className="share-subtitle">Share this link via</p>

                            <div className="social-share-options">
                                <button
                                    className="social-icon facebook"
                                    onClick={() => handleShare('facebook')}
                                    title="Share on Facebook"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                </button>

                                <button
                                    className="social-icon twitter"
                                    onClick={() => handleShare('twitter')}
                                    title="Share on Twitter"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                    </svg>
                                </button>

                                <button
                                    className="social-icon instagram"
                                    onClick={() => handleShare('instagram')}
                                    title="Share on Instagram"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                    </svg>
                                </button>

                                <button
                                    className="social-icon whatsapp"
                                    onClick={() => handleShare('whatsapp')}
                                    title="Share on WhatsApp"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488" />
                                    </svg>
                                </button>

                                <button
                                    className="social-icon telegram"
                                    onClick={() => handleShare('telegram')}
                                    title="Share on Telegram"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                                    </svg>
                                </button>
                            </div>

                            

                            <div className="copy-link-section">
                                <p className="copy-subtitle">Or copy link</p>
                                <div className="copy-link-container">
                                    <div className="link-display">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                        </svg>
                                        <span className="link-text">
                                            {window.location.href.length > 60
                                                ? window.location.href.substring(0, 60) + '...'
                                                : window.location.href}
                                        </span>

                                    </div>
                                    <button
                                        className="copy-btn"
                                        onClick={() => handleShare('copy')}
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Product Description Section */}
            <div className="product-description-section">
                {/* Product Details Section */}


                {/* About this item */}

            </div>

            {product.otherProducts && product.otherProducts.length > 0 && (
                <div className="other-products-section">
                    <ProductsSection
                        title="You may also like"
                        products={product.otherProducts}
                        showNavigation={false}
                        loading={isLoading}
                        displayMode="Carousel"
                    />
                </div>
            )}

            {/* Cart Sidebar */}
            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                freeDeliveryThreshold={product.freeDeliveryMinCartValue}
                deliveryCharge={product.deliveryCharges}
                cartItems={[]}
            />
            {showCartBanner && getTotalItems() > 0 && (
                <ViewCartBanner
                    itemCount={getTotalItems()}
                    totalAmount={getTotalAmount()}
                    onViewCartClick={handleViewCartClick}
                    onClose={() => setShowCartBanner(false)}
                    isVisible={true}
                />
            )}

            {/* Snackbar */}
            <Snackbar
                message={snackbar.message}
                type={snackbar.type}
                isVisible={snackbar.isVisible}
                onClose={hideSnackbar}
                duration={4000}
                position="top-right"
            />
        </div>
    );
};

export default ProductPage;
