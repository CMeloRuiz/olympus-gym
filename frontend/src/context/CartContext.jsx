import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'olympus_cart_v1';

const CartContext = createContext(null);

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Solo conservamos lo necesario y descartamos entradas corruptas.
    return parsed
      .filter((item) => item && item.id && item.name && Number.isFinite(Number(item.priceCop)))
      .map((item) => ({
        id: String(item.id),
        slug: String(item.slug || ''),
        name: String(item.name),
        priceCop: Number(item.priceCop),
        image: item.image || null,
        quantity: Math.min(50, Math.max(1, Number(item.quantity) || 1)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStorage);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* sin almacenamiento: el carrito vive solo en memoria */
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(50, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...current,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          priceCop: product.priceCop,
          image: product.image || (product.images && product.images[0] && product.images[0].url) || null,
          quantity: Math.min(50, Math.max(1, quantity)),
        },
      ];
    });
    setLastAdded({ name: product.name, at: Date.now() });
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    setItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.min(50, quantity) } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const { count, subtotal } = useMemo(
    () => ({
      count: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce((total, item) => total + item.priceCop * item.quantity, 0),
    }),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      lastAdded,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      open,
      close,
    }),
    [items, count, subtotal, isOpen, lastAdded, addItem, updateQuantity, removeItem, clear, open, close]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider');
  return context;
}
