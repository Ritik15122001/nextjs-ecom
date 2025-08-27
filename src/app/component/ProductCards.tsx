//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Eye, Clock, Plus, Minus, Share2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import ViewCartBanner from './Common/ViewCartBanner';
import { useCart } from '../context/CartContext';
import { addProductToCart, updateProductInCart } from '../services/api';
import Snackbar from './Common/Snackbar';
import StarRating from './Common/StarRating'
import CartSidebar from './Common/CartSideBar';
interface Product {
  id: number;
  name: string;
  category: string;
  code: string;
  unitPrice: number;
  discount: string | null;
  discountedPrice: number;
  inStock: boolean;
  displayImage: string;
  avgRating: number;
  totalRating: number;
  minLimit: number;
  maxLimit: number;
  label?: string;
  image?: string;
  size?: string;
  deliveryTime?: string;
}

interface ProductCardProps {
  product: Product;
  featured?: boolean;
  onQuantityChange?: (productId: number, quantity: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  featured = false,
  onQuantityChange,
}) => {
  const { t } = useLanguage();
  const router = useRouter();
  const { addToCart, updateQuantity, cartItems, removeFromCart } = useCart();

  const [quantity, setQuantity] = useState(0);
  const [showCartBanner, setShowCartBanner] = useState(true);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showNotify, setShowNotify] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [snackbar, setSnackbar] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  }>({
    show: false,
    message: '',
    type: 'info'
  });

  // And remove this useEffect as it's now obsolete
  useEffect(() => {
    setShowCartBanner(true);
  }, [quantity]);

  useEffect(() => {
    const itemInCart = cartItems.find((item) => item.id === product.id);
    if (itemInCart) {
      setQuantity(itemInCart.quantity);
    }
  }, [cartItems, product.id]);

  useEffect(() => {
    setShowCartBanner(quantity > 0);
  }, [quantity]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isShareModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isShareModalOpen]);

  const showSnackbar = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setSnackbar({ show: true, message, type });
  };

  const handleViewCartClick = () => { };

  const handleNotify = async (e: React.MouseEvent) => {
    e.stopPropagation();
    // Add your notification logic here
    showSnackbar('We will notify you when this product is back in stock!', 'info');
    setShowNotify(false);
  };

  // Inside ProductCard component (above return)

  const handleQuickShopClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (quantity === 0) {
      await handleAddToCart(e, true); // true → open sidebar after
    } else {
      setIsCartOpen(true);
    }
  };

  useEffect(() => {
  const headerElement = document.querySelector('.header');

  if (isCartOpen) {
    if (headerElement) {
      headerElement.style.display = 'none';
    }
  } else {
    if (headerElement) {
      headerElement.style.display = '';
    }
  }

  // Cleanup on unmount in case sidebar is still open
  return () => {
    if (headerElement) {
      headerElement.style.display = '';
    }
  };
}, [isCartOpen]);

  const handleShare = (platform: string) => {
    const currentUrl = `${window.location.origin}/products/${product.id}`;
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

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareModalOpen(!isShareModalOpen);
  };

  const closeShareModal = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setIsShareModalOpen(false);
  };

  const getImageSrc = () => {
    if (imageError) return '/images/placeholder.jpg';
    if (product.image) return product.image;
    return `https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${product.displayImage}`;
  };

  const hasRating = product.avgRating > 0 || product.totalRating > 0;

  const handleAddToCart = async (e: React.MouseEvent, openSidebarAfter = false) => {
    e.stopPropagation();
    if (!product.inStock) return;

    const newQuantity = product.minLimit;

    try {
      await addProductToCart(product.id, newQuantity);

      // Update UI cart state
      setQuantity(newQuantity);
      onQuantityChange?.(product.id, newQuantity);
      addToCart({
        id: product.id,
        name: product.name,
        category: product.category,
        quantity: newQuantity,
        price: product.discountedPrice,
        originalPrice: product.unitPrice,
        image: getImageSrc(),
        maxLimit: product.maxLimit,
        minLimit: product.minLimit,
        discount: product.discount ?? '',
        size: product.size || '',
      });

      // If we want to open sidebar directly after add-to-cart
      if (openSidebarAfter) {
        requestAnimationFrame(() => {
          // Short delay ensures DOM has applied cart changes
          setIsCartOpen(true);
        });
      }

    } catch (error) {
      console.error('Backend cart addition failed:', error);
      showSnackbar(error.message, 'error');
    }
  };

  const handleIncrease = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity < product.maxLimit) {
      const newQuantity = quantity + 1;
      const previousQuantity = quantity;

      try {
        await updateProductInCart(product.id, newQuantity);

        // Only update UI if backend call succeeds
        setQuantity(newQuantity);
        onQuantityChange?.(product.id, newQuantity);
        updateQuantity(product.id, newQuantity);

        showSnackbar('Quantity updated successfully!', 'success');
      } catch (err) {
        console.error('Failed to update cart quantity:', err);
        // Revert to previous quantity on error
        setQuantity(previousQuantity);
        showSnackbar('Requested quanity could not be fullfilled due to huge demand', 'error');
      }
    }
  };

  const handleDecrease = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const previousQuantity = quantity;

    if (quantity > product.minLimit) {
      const newQuantity = quantity - 1;

      try {
        await updateProductInCart(product.id, newQuantity);

        // Only update UI if backend call succeeds
        setQuantity(newQuantity);
        onQuantityChange?.(product.id, newQuantity);
        updateQuantity(product.id, newQuantity);

        showSnackbar('Quantity updated successfully!', 'success');
      } catch (err) {
        console.error('Failed to update cart quantity:', err);
        // Revert to previous quantity on error
        setQuantity(previousQuantity);
        showSnackbar('Failed to update quantity. Please try again.', 'error');
      }
    } else if (quantity === product.minLimit) {
      try {
        await updateProductInCart(product.id, 0);

        // Only update UI if backend call succeeds
        setQuantity(0);
        onQuantityChange?.(product.id, 0);
        updateQuantity(product.id, 0);

        // showSnackbar('Item removed from cart!', 'info');
      } catch (err) {
        console.error('Failed to remove product from cart:', err);
        // Revert to previous quantity on error
        setQuantity(previousQuantity);
        showSnackbar('Failed to remove item. Please try again.', 'error');
      }
    }
  };

  useEffect(() => {
    const mobileSearchSection = document.querySelector('.mobile-search-section');
    if (mobileSearchSection) {
      if (snackbar.show) {
        mobileSearchSection.style.display = 'none';
      } else {
        mobileSearchSection.style.display = '';
      }
    }

    return () => {
      // Cleanup on unmount or when snackbar changes to avoid stale style
      if (mobileSearchSection) {
        mobileSearchSection.style.display = '';
      }
    };
  }, [snackbar.show]);

  const handleCardClick = () => {
    router.push(`/products/${product.id}`);
  };

  return (
    <>
      <div
        className={`productCard-section-card cursor-pointer ${!product.inStock ? 'productCard-out-of-stock' : ''}`}
        onClick={handleCardClick}
      >
        <div className="productCard-section-wrapper">
          <div className="productCard-section-image-container">
            <img
              src={getImageSrc()}
              alt={product.name}
              onError={() => setImageError(true)}
              className="productCard-section-image"
            />

            <button
              onClick={handleShareClick}
              className="productCard-section-share-button"
              aria-label="Share product"
            >
              <Share2
                className="productCard-section-share-icon"
                aria-hidden="true"
              />
            </button>

            {product.discount && (
              <span className="productCard-section-discount-badge">
                {product.discount}
              </span>
            )}
            {!product.inStock && (
              <span className="productCard-section-label productCard-section-label-out">
                {t("out_of_stock")}
              </span>
            )}



            <div className="productCard-section-actions">
              <div className="productCard-section-action-buttons">
                {quantity === 0 ? (
                  product.inStock ? (
                    <button
                      type='button'
                      className="productCard-section-add-button"
                      onClick={handleAddToCart}
                      aria-label={t("add_to_cart")}
                    >
                      <ShoppingBag className="productCard-section-icon" aria-hidden="true" />
                      {t("add_to_cart") || "ADD"}
                    </button>
                  ) : (
                    <button
                      type='button'
                      className="productCard-section-notify-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowNotify(true);
                      }}
                      aria-label="Notify when available"
                    >
                      Notify Me
                    </button>
                  )

                ) : (
                  <div className="productCard-section-quantity-controls">
                    <button
                      type='button'
                      className="productCard-section-quantity-btn"
                      onClick={handleDecrease}
                      aria-label="Decrease quantity"
                      disabled={quantity <= product.minLimit - 1}
                    >
                      <Minus className="productCard-section-quantity-icon" />
                    </button>
                    <span className="productCard-section-quantity-display">
                      {quantity}
                    </span>
                    <button
                      className="productCard-section-quantity-btn"
                      onClick={handleIncrease}
                      aria-label="Increase quantity"
                      disabled={quantity >= product.maxLimit}
                    >
                      <Plus className="productCard-section-quantity-icon" />
                    </button>
                  </div>
                )}

                <button
                  className="productCard-section-quickshop-button"
                  aria-label={t("quick_shop")}
                  onClick={handleQuickShopClick}

                >
                  <Eye className="productCard-section-icon" aria-hidden="true" />
                  {t("quick_shop")}
                </button>

              </div>
            </div>

            {/* ✅ Mobile logic */}
            {quantity === 0 ? (
              <button
                className="productCard-section-mobile-add-button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                aria-label={t("add_to_cart")}
              >
                ADD
              </button>
            ) : (
              product.inStock && (
                <div className="productCard-section-mobile-quantity-controls">
                  <button
                    className="productCard-section-mobile-quantity-btn"
                    onClick={handleDecrease}
                    aria-label="Decrease quantity"
                    disabled={quantity <= product.minLimit - 1}
                  >
                    <Minus className="productCard-section-mobile-quantity-icon" />
                  </button>
                  <span className="productCard-section-mobile-quantity-display">
                    {quantity}
                  </span>
                  <button
                    className="productCard-section-mobile-quantity-btn"
                    onClick={handleIncrease}
                    aria-label="Increase quantity"
                    disabled={quantity >= product.maxLimit}
                  >
                    <Plus className="productCard-section-mobile-quantity-icon" />
                  </button>
                </div>
              )
            )}
          </div>

          <div className="productCard-section-details">
            <div className="productCard-section-content">
              <div className="productCard-section-category-info">
                <span>{product.category}</span>
              </div>

              <h3 className="productCard-section-name" title={product.name}>
                {product.name.length > 25 ? `${product.name.slice(0, 75)}...` : product.name}
              </h3>
              {hasRating && (
                <div className="productCard-section-rating">
                  <StarRating rating={product.avgRating} />
                  <span className="productCard-section-reviews">
                    ({product.avgRating.toFixed(1)}|{product.totalRating} )
                  </span>
                </div>
              )}
              {product.deliveryTime && (
                <div className="productCard-section-delivery-info">
                  <Clock className="productCard-section-delivery-icon" aria-hidden="true" />
                  <span>{product.deliveryTime}</span>
                </div>
              )}
            </div>

            <div className="productCard-section-price-container">
              {product.discount ? (
                <>
                  <span className="productCard-section-discounted-price">
                    {new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                    }).format(product.discountedPrice)}
                  </span>
                  <span className="productCard-section-original-price">
                    MRP {new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                    }).format(product.unitPrice)}
                  </span>
                </>
              ) : (
                <span className="productCard-section-discounted-price">
                  {new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                  }).format(product.unitPrice)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Centered Share Modal - Portal to body */}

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
                      {window.location.href.length > 50
                        ? window.location.href.substring(0, 50) + '...'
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
      {showCartBanner && (
        <ViewCartBanner
          itemCount={quantity}
          totalAmount={quantity * (product.discountedPrice || product.unitPrice)}
          onViewCartClick={handleViewCartClick}
          onClose={() => setShowCartBanner(false)}
          isVisible={true}
        />
      )}

     
       <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems} // from your useCart()
        onUpdateQuantity={(itemId: number, newQuantity: number) => {
          updateQuantity(itemId, newQuantity); // from useCart
        }}
        onRemoveItem={(itemId: number) => {
          removeFromCart(itemId); // from useCart
        }}
      />




      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        isVisible={snackbar.show}
        onClose={() => setSnackbar({ ...snackbar, show: false })}
        duration={3000}
      />
    </>
  );
};

export default ProductCard;