import { Product, useShop } from "@/lib/ShopContext";
import { useCart } from "@/lib/CartContext";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { QuickViewModal } from "./QuickViewModal";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist } = useShop();
  const { addToCart } = useCart();
  const isWishlisted = isInWishlist(product.id);
  const [showQuickView, setShowQuickView] = useState(false);

  const productThumbnail = product.images && product.images.length > 0 
    ? product.images[0] 
    : "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800";

  const handleAddToCart = (p: Product) => {
    addToCart(p);
  };

  return (
    <>
      <motion.div 
        className="group relative bg-card border border-transparent hover:border-gold/30 transition-all duration-500 rounded-2xl overflow-hidden premium-shadow hover-lift"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        data-testid={`card-product-${product.id}`}
      >
        {/* Image Container */}
        <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-900">
          <img 
            src={productThumbnail} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
            <Button 
              size="icon" 
              variant="secondary" 
              className="rounded-full hover:bg-gold hover:text-black transition-colors"
              onClick={() => handleAddToCart(product)}
              data-testid={`button-add-cart-${product.id}`}
            >
              <ShoppingBag className="h-4 w-4" />
            </Button>
            
            {/* Quick View Button */}
            <Button 
              variant="secondary" 
              className="rounded-full hover:bg-white hover:text-black transition-colors font-medium text-xs uppercase tracking-widest px-4"
              onClick={() => setShowQuickView(true)}
              data-testid={`button-quick-view-${product.id}`}
            >
              <Eye className="h-4 w-4 mr-1" />
              Quick View
            </Button>
            
            <Button 
              size="icon" 
              variant="secondary" 
              className={cn(
                "rounded-full transition-colors",
                isWishlisted ? "bg-red-500 text-white hover:bg-red-600" : "hover:bg-red-500 hover:text-white"
              )}
              onClick={() => toggleWishlist(product.id)}
              data-testid={`button-wishlist-${product.id}`}
            >
              <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
            </Button>
          </div>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
            {product.isNew && (
              <span className="bg-gold text-black text-[10px] font-bold px-2 py-1 uppercase tracking-widest shadow-sm">
                New
              </span>
            )}
            {product.tags && product.tags.map((tag, index) => (
              <span key={index} className="bg-black/70 backdrop-blur-sm text-white border border-white/20 text-[10px] font-bold px-2 py-1 uppercase tracking-widest shadow-sm">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="p-4 text-center space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-widest">{product.category}</p>
          <h3 className="font-serif text-lg text-foreground group-hover:text-gold transition-colors line-clamp-1">
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <div className="flex items-center justify-center gap-2 text-sm font-medium">
            <span className="text-gold">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-muted-foreground line-through text-xs">₹{product.originalPrice.toLocaleString()}</span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={product}
        open={showQuickView}
        onOpenChange={setShowQuickView}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}
