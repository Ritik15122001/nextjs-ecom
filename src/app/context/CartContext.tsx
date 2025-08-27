'use client';
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getCart } from '@/app/services/api'; // Import your API function

interface CartItem {
    id: number;
    productId?: number; // Add productId for API operations
    name: string;
    category: string;
    quantity: number;
    price: number;
    originalPrice: number;
    image: string;
    maxLimit: number;
    minLimit: number;
    discount?: string;
    size?: string;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (item: CartItem) => void;
    updateQuantity: (id: number, quantity: number) => void;
    removeFromCart: (id: number) => void;
    clearCart: () => void;
    // New method to refresh cart from API
    refreshCartFromAPI: () => Promise<void>;
    // Method to set cart items directly (for API sync)
    setCartItems: (items: CartItem[]) => void;
    // New properties for global banner
    showCartBanner: boolean;
    setShowCartBanner: (show: boolean) => void;
    getTotalItems: () => number;
    getTotalAmount: () => number;
    // Loading state for API operations
    isLoading: boolean;
    error: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const LOCAL_STORAGE_KEY = 'yourapp_cart';

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [showCartBanner, setShowCartBanner] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    console.log("CartItem-->", cartItems);

    // Load from localStorage on first mount
    useEffect(() => {
        const storedCart = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedCart) {
            try {
                const parsed = JSON.parse(storedCart);
                if (Array.isArray(parsed)) {
                    setCartItems(parsed);
                }
            } catch (err) {
                console.error('Failed to parse cart from localStorage:', err);
            }
        }
        setIsLoaded(true);
    }, []);

    // Update localStorage when cartItems change
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cartItems));
        }
    }, [cartItems, isLoaded]);

    // Show/hide banner based on cart items
    useEffect(() => {
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        setShowCartBanner(totalItems > 0);
    }, [cartItems]);

    // Method to refresh cart data from API
    const refreshCartFromAPI = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await getCart();

            const parsedItems: CartItem[] = res.cartItems.map((item: any) => ({
                id: item.id,
                productId: item.productId,
                name: item.name,
                category: item.category,
                price: item.discountedPrice,
                originalPrice: item.unitPrice,
                quantity: item.quantity,
                image: `https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${item.displayUrl}`,
                size: item.shortDescription,
                minLimit: item.minLimit || 0,
                maxLimit: item.maxLimit,
            }));

            setCartItems(parsedItems);
        } catch (err) {
            console.error('Error refreshing cart from API:', err);
            setError('Failed to refresh cart');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Method to set cart items directly (useful for API sync)
    const setCartItemsHandler = (items: CartItem[]) => {
        setCartItems(items);
    };

    const addToCart = (newItem: CartItem) => {
        setCartItems((prev) => {
            const existingItem = prev.find((item) => {
                // Check both id and productId for matching
                return item.id === newItem.id ||
                    (item.productId && newItem.productId && item.productId === newItem.productId);
            });

            if (existingItem) {
                return prev.map((item) =>
                    (item.id === newItem.id ||
                        (item.productId && newItem.productId && item.productId === newItem.productId))
                        ? {
                            ...item,
                            quantity: Math.min(
                                item.quantity + newItem.quantity,
                                item.maxLimit
                            ),
                        }
                        : item
                );
            } else {
                return [...prev, newItem];
            }
        });
    };

    const updateQuantity = (id: number, quantity: number) => {
        setCartItems((prev) => {
            if (quantity <= 0) {
                return prev.filter((item) => item.id !== id && item.productId !== id);
            }
            return prev.map((item) =>
                (item.id === id || item.productId === id)
                    ? { ...item, quantity }
                    : item
            );
        });
    };

    const removeFromCart = (id: number) => {
        console.log("Removing item with id:", id);
        setCartItems((prev) => prev.filter((item) => item.id !== id && item.productId !== id));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const getTotalItems = () => {
        return cartItems.reduce((sum, item) => sum + item.quantity, 0);
    };

    const getTotalAmount = () => {
        return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                refreshCartFromAPI,
                setCartItems: setCartItemsHandler,
                showCartBanner,
                setShowCartBanner,
                getTotalItems,
                getTotalAmount,
                isLoading,
                error
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
};
