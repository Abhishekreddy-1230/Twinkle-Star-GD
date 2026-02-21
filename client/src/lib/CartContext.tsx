import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@/lib/ShopContext";
import { ToastAction } from "@/components/ui/toast";

export interface CartItem {
  product: Product;
  quantity: number;
  variantId?: string;
  selectedWeight?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, quantity?: number, variantIndex?: number) => void;
  removeFromCart: (productId: string, variantIndex?: number) => void;
  updateQuantity: (productId: string, quantity: number, variantIndex?: number) => void;
  clearCart: () => void;
  isInCart: (productId: string, variantIndex?: number) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "twinklestar_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  
  const cartTotal = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const addToCart = (product: Product, quantity: number = 1, variantIndex?: number) => {
    let isUpdate = false;
    let newTotalQty = quantity;
    
    const variant = variantIndex !== undefined && product.variants ? product.variants[variantIndex] : null;
    const itemKey = variant ? `${product.id}-${variant.weight}` : product.id;

    setCartItems((prev) => {
      const existing = prev.find((item) => {
        const existingKey = item.selectedWeight ? `${item.product.id}-${item.selectedWeight}` : item.product.id;
        return existingKey === itemKey;
      });

      if (existing) {
        isUpdate = true;
        newTotalQty = existing.quantity + quantity;
        return prev.map((item) => {
          const currentKey = item.selectedWeight ? `${item.product.id}-${item.selectedWeight}` : item.product.id;
          return currentKey === itemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      }

      const newItem: CartItem = { 
        product: variant ? {
          ...product,
          name: variant.title,
          price: variant.price,
          weight: variant.weight,
        } : product, 
        quantity,
        selectedWeight: variant?.weight
      };
      return [...prev, newItem];
    });
    
    const displayPrice = variant ? variant.price : product.price;
    const displayName = variant ? variant.title : product.name;
    const itemTotal = displayPrice * quantity;
    
    toast({
      title: isUpdate ? "Cart Updated" : "Added to Cart",
      description: (
        <div className="flex flex-col gap-1">
          <span className="font-medium">{displayName}</span>
          <span className="text-sm text-muted-foreground">
            {quantity > 1 ? `${quantity} items` : "1 item"} added {isUpdate ? `(${newTotalQty} total)` : ""} - ₹{itemTotal.toLocaleString()}
          </span>
        </div>
      ),
      duration: 4000,
      action: (
        <ToastAction altText="View Cart" onClick={() => window.location.href = "/cart"}>
          View Cart
        </ToastAction>
      ),
    });
  };

  const removeFromCart = (productId: string, variantIndex?: number) => {
    // Basic implementation for simplicity, can be refined
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number, variantIndex?: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantIndex);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const isInCart = (productId: string) =>
    cartItems.some((item) => item.product.id === productId);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
