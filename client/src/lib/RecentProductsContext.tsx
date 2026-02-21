import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Product } from "./ShopContext";

interface RecentProductsContextType {
  recentlyViewed: string[];
  addToRecentlyViewed: (productId: string) => void;
}

const RecentProductsContext = createContext<RecentProductsContextType | undefined>(undefined);

export function RecentProductsProvider({ children }: { children: ReactNode }) {
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => {
    const saved = localStorage.getItem("recently_viewed");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("recently_viewed", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const addToRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      const updated = [productId, ...filtered].slice(0, 10); // Keep last 10
      return updated;
    });
  };

  return (
    <RecentProductsContext.Provider value={{ recentlyViewed, addToRecentlyViewed }}>
      {children}
    </RecentProductsContext.Provider>
  );
}

export function useRecentProducts() {
  const context = useContext(RecentProductsContext);
  if (context === undefined) {
    throw new Error("useRecentProducts must be used within a RecentProductsProvider");
  }
  return context;
}
