import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '../types';
import toast from 'react-hot-toast';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),

      addItem: (product, quantity = 1) => {
        const available = product.inventory ? product.inventory.currentQty : 999;
        if (available <= 0) {
          toast.error('عذراً، هذا المنتج نفد من المخزون');
          return;
        }

        const currentItems = get().items;
        const existing = currentItems.find((item) => item.product.id === product.id);

        if (existing) {
          const newQty = existing.quantity + quantity;
          if (newQty > available) {
            toast.error(`الكمية المتوفرة في المخزون هي ${available} فقط`);
            return;
          }
          set({
            items: currentItems.map((item) =>
              item.product.id === product.id ? { ...item, quantity: newQty } : item
            ),
          });
        } else {
          if (quantity > available) {
            toast.error(`الكمية المتوفرة في المخزون هي ${available} فقط`);
            return;
          }
          set({
            items: [...currentItems, { product, quantity }],
          });
        }
        toast.success(`تمت إضافة «${product.name}» إلى السلة 🛒`);
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.product.id !== productId) });
        toast.success('تم حذف المنتج من السلة');
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        const item = get().items.find((i) => i.product.id === productId);
        if (item && item.product.inventory && quantity > item.product.inventory.currentQty) {
          toast.error(`الكمية المتوفرة هي ${item.product.inventory.currentQty} فقط`);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      getTotalPrice: () =>
        get().items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    }),
    {
      name: 'atour_najd_cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
