//@ts-ignore
//@ts-nocheck
'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getCart } from '../services/api'; // Adjust the path accordingly

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [cartTotals, setCartTotals] = useState(null);

    const fetchAndSetCart = async () => {
        try {
            const res = await getCart();
            const items = res.cartItems.map((item) => ({
                id: item.id,
                productId: item.productId,
                name: item.name,
                category: item.category,
                price: item.discountedPrice,
                originalPrice: item.unitPrice,
                quantity: item.quantity,
                image: `https://yournotebookprod.blob.core.windows.net/201301/product/wcdn/${item.displayUrl}`,
                size: item.shortDescription || '',
                minLimit: item.minLimit,
                maxLimit: item.maxLimit,
                discount: item.discount || '',
            }));

            setCartItems(items);
            setCartTotals({
                itemTotal: res.itemTotal,
                totalAmount: res.totalAmount,
                totalSaving: res.totalSaving,
                deliveryCharges: res.deliveryCharges,
                totalItems: res.totalItems,
            });
        } catch (error) {
            console.error('Failed to fetch cart:', error);
            setCartItems([]);
            setCartTotals(null);
        }
    };

    useEffect(() => {
        fetchAndSetCart();
    }, []);

    return (
        <CartContext.Provider value={{ cartItems, cartTotals, fetchAndSetCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);