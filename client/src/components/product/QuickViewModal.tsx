import { useState, useEffect, useCallback } from "react";
import { Product } from "@/lib/ShopContext";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface QuickViewModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart: (product: Product) => void;
}

export function QuickViewModal({ product, open, onOpenChange, onAddToCart }: QuickViewModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setSelectedImageIndex(0);
    }
  }, [open, product]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      onOpenChange(false);
    }
  }, [onOpenChange]);

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, handleKeyDown]);

  if (!product) return null;

  const images = product.images && product.images.length > 0 
    ? product.images 
    : ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-[800px] bg-card border-silver/30 p-0 overflow-hidden"
        data-testid="dialog-quick-view"
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Gallery */}
          <div className="bg-secondary/10 p-4">
            <div className="aspect-square relative overflow-hidden rounded-sm mb-4">
              <img
                src={images[selectedImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-quick-view-main"
              />
            </div>
            
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImageIndex(i)}
                    className={cn(
                      "w-16 h-16 rounded-sm overflow-hidden border-2 transition-all flex-shrink-0",
                      selectedImageIndex === i ? "border-gold" : "border-transparent hover:border-silver/50"
                    )}
                    data-testid={`button-thumbnail-${i}`}
                  >
                    <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-6 flex flex-col">
            <DialogHeader className="text-left mb-4">
              <span className="text-gold text-xs uppercase tracking-widest font-bold mb-1">{product.category}</span>
              <DialogTitle className="text-2xl font-display">{product.name}</DialogTitle>
              <DialogDescription className="sr-only">Quick view of {product.name}</DialogDescription>
            </DialogHeader>

            <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3" data-testid="text-quick-view-description">
              {product.description}
            </p>

            <div className="space-y-3 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold text-gold" data-testid="text-quick-view-price">
                  ₹{product.price.toLocaleString()}
                </span>
                {product.originalPrice && (
                  <span className="text-muted-foreground line-through text-sm">
                    ₹{product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-muted-foreground">Purity</span>
                  <span className="font-medium" data-testid="text-quick-view-purity">{product.purity}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-muted-foreground">Weight</span>
                  <span className="font-medium" data-testid="text-quick-view-weight">{product.weight}</span>
                </div>
              </div>
            </div>

            <div className="mt-auto space-y-3">
              <Button 
                className="w-full bg-gold text-black hover:bg-gold/90"
                onClick={() => {
                  onAddToCart(product);
                  onOpenChange(false);
                }}
                data-testid="button-quick-view-add-cart"
              >
                Add to Cart
              </Button>
              
              <Link href={`/product/${product.slug}`}>
                <Button 
                  variant="outline" 
                  className="w-full hover:border-gold hover:text-gold"
                  onClick={() => onOpenChange(false)}
                  data-testid="button-quick-view-details"
                >
                  View Full Details
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
