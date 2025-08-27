// store/slices/cartSlice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: number;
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
  code?: string;
}

interface CartState {
  items: CartItem[];
  totalQuantity: number;
  totalAmount: number;
  originalTotalAmount: number;
  totalSavings: number;
  isOpen: boolean;
}

const initialState: CartState = {
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
  originalTotalAmount: 0,
  totalSavings: 0,
  isOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const newItem = action.payload;
      const existingItem = state.items.find(item => item.id === newItem.id);

      if (existingItem) {
        // Update existing item quantity (respecting max limit)
        const newQuantity = Math.min(
          existingItem.quantity + newItem.quantity,
          existingItem.maxLimit
        );
        existingItem.quantity = newQuantity;
      } else {
        // Add new item to cart
        state.items.push({
          ...newItem,
          quantity: Math.max(newItem.quantity, newItem.minLimit),
        });
      }

      // Recalculate totals
      cartSlice.caseReducers.calculateTotals(state);
    },

    removeFromCart: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      state.items = state.items.filter(item => item.id !== id);
      cartSlice.caseReducers.calculateTotals(state);
    },

    updateQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(item => item.id === id);

      if (item) {
        // Ensure quantity is within limits
        const newQuantity = Math.max(
          Math.min(quantity, item.maxLimit),
          item.minLimit
        );
        item.quantity = newQuantity;
        cartSlice.caseReducers.calculateTotals(state);
      }
    },

    increaseQuantity: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const item = state.items.find(item => item.id === id);

      if (item && item.quantity < item.maxLimit) {
        item.quantity += 1;
        cartSlice.caseReducers.calculateTotals(state);
      }
    },

    decreaseQuantity: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const item = state.items.find(item => item.id === id);

      if (item && item.quantity > item.minLimit) {
        item.quantity -= 1;
        cartSlice.caseReducers.calculateTotals(state);
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      state.originalTotalAmount = 0;
      state.totalSavings = 0;
    },

    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },

    openCart: (state) => {
      state.isOpen = true;
    },

    closeCart: (state) => {
      state.isOpen = false;
    },

    calculateTotals: (state) => {
      let totalQuantity = 0;
      let totalAmount = 0;
      let originalTotalAmount = 0;

      state.items.forEach(item => {
        totalQuantity += item.quantity;
        totalAmount += item.price * item.quantity;
        originalTotalAmount += item.originalPrice * item.quantity;
      });

      state.totalQuantity = totalQuantity;
      state.totalAmount = totalAmount;
      state.originalTotalAmount = originalTotalAmount;
      state.totalSavings = originalTotalAmount - totalAmount;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  toggleCart,
  openCart,
  closeCart,
  calculateTotals,
} = cartSlice.actions;

export default cartSlice.reducer;