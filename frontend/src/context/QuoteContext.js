import { createContext, useContext, useState, useEffect, useCallback } from "react";

// Local-only quote cart — no backend, no auth.
// Persisted to localStorage so the user's list survives reloads.
// Each item shape: { id, label, name, img, category, qty }

const QuoteContext = createContext();
const STORAGE_KEY = "comersem_quote_items_v2";

// Migration from v1 (which had no qty)
const loadInitial = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    const legacy = localStorage.getItem("comersem_quote_items_v1");
    if (legacy) {
      const arr = JSON.parse(legacy);
      return Array.isArray(arr) ? arr.map((it) => ({ ...it, qty: 1 })) : [];
    }
    return [];
  } catch {
    return [];
  }
};

export const QuoteProvider = ({ children }) => {
  const [items, setItems] = useState(loadInitial);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore quota errors */
    }
  }, [items]);

  // Add — if product already exists, increment qty
  const addItem = useCallback((item) => {
    setItems((prev) => {
      const i = prev.findIndex((p) => p.id === item.id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: (copy[i].qty || 1) + 1 };
        return copy;
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const incrementItem = useCallback((id) => {
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: (p.qty || 1) + 1 } : p))
    );
  }, []);

  const decrementItem = useCallback((id) => {
    setItems((prev) =>
      prev
        .map((p) =>
          p.id === id ? { ...p, qty: Math.max(0, (p.qty || 1) - 1) } : p
        )
        .filter((p) => p.qty > 0)
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Totals
  const totalQty = items.reduce((s, it) => s + (it.qty || 1), 0);

  return (
    <QuoteContext.Provider
      value={{
        items,
        count: totalQty,           // total units (used in header chip)
        uniqueCount: items.length, // distinct product lines
        addItem,
        incrementItem,
        decrementItem,
        removeItem,
        clear,
        drawerOpen,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuote = () => useContext(QuoteContext);
