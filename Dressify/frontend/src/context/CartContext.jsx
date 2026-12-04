import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '../components/ToastProvider';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const STORAGE_KEY = 'dressify_bag';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const addToast = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = ({ product, variant, quantity = 1 }) => {
    if (!product || !variant) return;

    const maxStock = Number(variant.stock_quantity || 0);
    if (maxStock <= 0) {
      addToast('Selected size & color is currently out of stock', 'error');
      return;
    }

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) =>
          entry.productId === product.id &&
          entry.size === variant.size &&
          entry.color === variant.color
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        const nextQty = Math.min(updated[existingIndex].quantity + quantity, maxStock);
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty, maxStock };
        return updated;
      }

      return [
        ...prev,
        {
          key: `${product.id}-${variant.size}-${variant.color}`,
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          price: Number(product.price),
          size: variant.size,
          color: variant.color,
          quantity: Math.min(quantity, maxStock),
          maxStock,
        },
      ];
    });

    addToast(`Added ${product.name} (${variant.size} / ${variant.color}) to bag`);
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = Math.min(item.quantity + delta, item.maxStock || 99);
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setIsDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
