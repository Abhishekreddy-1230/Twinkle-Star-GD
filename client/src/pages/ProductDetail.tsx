import { Layout } from "@/components/layout/Layout";
import { useShop } from "@/lib/ShopContext";
import { useCart } from "@/lib/CartContext";
import { useRecentProducts } from "@/lib/RecentProductsContext";
import { useParams, useLocation, Link } from "wouter";
import { ProductCard } from "@/components/product/ProductCard";
import { RecentlyViewedCarousel } from "@/components/product/RecentlyViewedCarousel";
import { Button } from "@/components/ui/button";
import { Heart, Share2, MessageCircle, MapPin, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function YouMayAlsoLike({ productId, category }: { productId: string; category: string }) {
  const { products } = useShop();
  const related = products.filter(p => p.category === category && p.id !== productId).slice(0, 4);
  
  if (related.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {related.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { products, toggleWishlist, isInWishlist } = useShop();
  const { addToCart } = useCart();
  const { addToRecentlyViewed } = useRecentProducts();
  const { toast } = useToast();
  const product = products.find(p => p.slug === id || p.id === id);

  useEffect(() => {
    if (product) {
      addToRecentlyViewed(product.id);
    }
  }, [product?.id]);

  const [quantity, setQuantity] = useState(1);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [selectedWeight, setSelectedWeight] = useState("");
  const [pincode, setPincode] = useState("");
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZooming, setIsZooming] = useState(false);

  if (!product) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <h1 className="text-2xl font-display mb-4">Product Not Found</h1>
          <Button onClick={() => setLocation("/products")}>Back to Products</Button>
        </div>
      </Layout>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  
  // Variant Logic
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
  
  const currentVariant = selectedVariantIndex !== null && product.variants && product.variants[selectedVariantIndex]
    ? product.variants[selectedVariantIndex]
    : null;

  const displayPrice = currentVariant ? currentVariant.price : (product.price || 0);
  const displayMRP = currentVariant ? currentVariant.mrp : (product.originalPrice || (product.price ? product.price * 1.2 : 0));
  const displayName = currentVariant ? currentVariant.title : product.name;
  const displayDescription = currentVariant ? currentVariant.description : product.description;
  const displaySKU = currentVariant ? currentVariant.sku : `TWL-${product.id.slice(-8)}`;
  const displayWeight = currentVariant ? currentVariant.weight : product.weight;
  
  const images = currentVariant && currentVariant.images && Array.isArray(currentVariant.images) && currentVariant.images.length > 0
    ? currentVariant.images
    : (product.gallery && Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : (Array.isArray(product.images) && product.images.length > 0 ? [product.images[0]] : ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800"]));
    
  const videos = product.videos || [];
  const totalMedia = [...images, ...videos];
  const variants = product.variants || [];

  const handleMediaSelect = (index: number) => {
    setSelectedMediaIndex(index);
    setMediaType(index < images.length ? 'image' : 'video');
  };

  const handleWeightSelect = (index: number | null) => {
    setSelectedVariantIndex(index);
    setSelectedMediaIndex(0);
    setMediaType('image');
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const touch = e.touches[0];
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((touch.clientX - left) / width) * 100;
    const y = ((touch.clientY - top) / height) * 100;
    setZoomPos({ x, y });
    if (!isZooming) setIsZooming(true);
  };

  const handleAddToCart = () => {
    const productToCart = {
      ...product,
      name: displayName,
      price: displayPrice,
      weight: displayWeight,
      sku: displaySKU
    };
    addToCart(productToCart as any, quantity);
    toast({
      title: "Added to Cart",
      description: `${displayName} has been added to your cart.`,
    });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `Check out ${displayName} at Twinkle Star Gold & Diamonds`;
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, text: shareText, url: shareUrl });
      } catch (err) {
        copyToClipboard(shareUrl);
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };
  
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShareSuccess(true);
      toast({ title: "Link Copied", description: "Product link has been copied to your clipboard.", duration: 2000 });
      setTimeout(() => setShareSuccess(false), 2000);
    } catch (err) {
      toast({ variant: "destructive", title: "Copy Failed", description: "Could not copy link to clipboard." });
    }
  };

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-8 bg-card px-4 py-2 rounded-full border border-border w-fit shadow-sm">
            <Link href="/" className="hover:text-gold transition-colors">Dashboard</Link>
            <span className="opacity-30">/</span>
            <Link href="/products" className="hover:text-gold transition-colors">Products</Link>
            <span className="opacity-30">/</span>
            <span>{product.category}</span>
            <span className="opacity-30">/</span>
            <span className="text-gold font-bold">Product Details</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-card p-6 rounded-3xl shadow-sm border border-border">
              <div 
                className="aspect-square relative mb-6 flex items-center justify-center bg-background/50 rounded-2xl overflow-hidden cursor-none group touch-none"
                onMouseEnter={() => mediaType === 'image' && setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
                onTouchEnd={() => setIsZooming(false)}
              >
                {mediaType === 'image' ? (
                  <>
                    <img 
                      src={totalMedia[selectedMediaIndex]} 
                      alt={displayName} 
                      className={cn(
                        "max-w-full max-h-full object-contain transition-all duration-700 ease-in-out",
                        isZooming ? "scale-110 opacity-50 blur-[2px]" : "scale-100 opacity-100 blur-0"
                      )} 
                    />
                    {isZooming && (
                      <>
                        <div 
                          className="absolute inset-0 pointer-events-none transition-opacity duration-500 ease-in-out opacity-100"
                          style={{
                            backgroundImage: `url(${totalMedia[selectedMediaIndex]})`,
                            backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                            backgroundSize: '300%',
                            clipPath: `circle(100px at ${zoomPos.x}% ${zoomPos.y}%)`,
                          }}
                        >
                          <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]" />
                        </div>
                        {/* Luxury Lens Overlay */}
                        <div 
                          className="absolute pointer-events-none w-[200px] h-[200px] rounded-full border border-silver/30 shadow-[0_0_30px_rgba(255,255,255,0.1),0_10px_40px_rgba(0,0,0,0.5)] bg-white/5 backdrop-blur-[2px] transition-transform duration-200 ease-out"
                          style={{
                            left: `${zoomPos.x}%`,
                            top: `${zoomPos.y}%`,
                            transform: 'translate(-50%, -50%)',
                          }}
                        />
                      </>
                    )}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-gold/60 opacity-0 group-hover:opacity-100 transition-all duration-700 font-medium pointer-events-none hidden md:block">
                      Hover to explore
                    </div>
                  </>
                ) : (
                  <video src={totalMedia[selectedMediaIndex]} className="w-full h-full object-cover" controls autoPlay loop muted />
                )}
              </div>
              <div className="flex gap-3 justify-start overflow-x-auto pb-4 scrollbar-hide">
                {totalMedia.map((media, i) => (
                  <button
                    key={i}
                    onClick={() => handleMediaSelect(i)}
                    className={cn(
                      "w-20 h-20 rounded-xl border-2 overflow-hidden flex-shrink-0 smooth-transition relative group",
                      selectedMediaIndex === i 
                        ? "border-gold scale-105 shadow-[0_0_15px_rgba(212,175,55,0.3)]" 
                        : "border-border/50 hover:border-silver/30"
                    )}
                  >
                    <img 
                      src={media} 
                      alt="" 
                      className={cn(
                        "w-full h-full object-cover transition-transform duration-700",
                        selectedMediaIndex === i ? "scale-110" : "scale-100 group-hover:scale-105"
                      )} 
                    />
                    {selectedMediaIndex === i && (
                      <div className="absolute inset-0 bg-gold/5 pointer-events-none" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border relative">
              <div className="flex justify-between items-start mb-6">
                <h1 className="text-2xl font-serif font-bold text-foreground pr-4 leading-tight">{displayName}</h1>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => toggleWishlist(product.id)} 
                    className={cn("text-muted-foreground hover:text-red-500 transition-colors", isWishlisted && "text-red-500")}
                    data-testid="button-wishlist"
                  >
                    <Heart className={cn("h-5 w-5", isWishlisted && "fill-current")} />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={handleShare} 
                    className="text-muted-foreground hover:text-gold transition-colors"
                    data-testid="button-share"
                  >
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1 mb-8">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-gold">₹{displayPrice.toLocaleString()}.00</span>
                  <span className="text-xs text-muted-foreground">Inclusive of all taxes</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  M.R.P <span className="line-through">₹{displayMRP.toLocaleString()}.00</span>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-10">
                <div className="flex items-center bg-secondary/50 border border-border rounded-full px-2 py-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-gold"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="mx-4 font-medium min-w-[24px] text-center text-foreground">{quantity}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-gold"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
                <Button 
                  onClick={handleAddToCart} 
                  className="bg-gold hover:bg-gold-light text-gold-foreground px-8 h-12 rounded-full flex items-center gap-2 text-base font-bold transition-all active-elevate-2 shadow-lg shadow-gold/20 flex-1 sm:flex-initial"
                  data-testid="button-add-to-cart"
                >
                  Add To Cart
                </Button>
              </div>

              {product.weight && (
                <div className="mb-10">
                  <p className="text-xs font-bold text-muted-foreground mb-4 uppercase tracking-widest">Select Weight (gm)</p>
                  <div className="flex flex-wrap gap-3">
                    {/* Base Weight Option */}
                    <Button 
                      variant={selectedVariantIndex === null ? "default" : "outline"}
                      onClick={() => handleWeightSelect(null)} 
                      className={cn(
                        "rounded-full px-6 transition-all font-bold h-10",
                        selectedVariantIndex === null 
                          ? "bg-gold text-gold-foreground border-gold" 
                          : "border-border text-muted-foreground hover:border-gold hover:text-gold"
                      )}
                      data-testid={`button-weight-base`}
                    >
                      {product.weight}
                    </Button>

                    {/* Variant Options */}
                    {variants.map((v, idx) => (
                      <Button 
                        key={`${v.weight}-${idx}`} 
                        variant={selectedVariantIndex === idx ? "default" : "outline"}
                        onClick={() => handleWeightSelect(idx)} 
                        className={cn(
                          "rounded-full px-6 transition-all font-bold h-10",
                          selectedVariantIndex === idx 
                            ? "bg-gold text-gold-foreground border-gold" 
                            : "border-border text-muted-foreground hover:border-gold hover:text-gold"
                        )}
                        data-testid={`button-weight-${v.weight}`}
                      >
                        {v.weight}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-12">
                <p className="text-xs font-bold text-muted-foreground mb-4 uppercase tracking-widest">Check Delivery Status</p>
                <div className="flex items-center gap-4 border-b border-border pb-3 relative max-w-md">
                  <MapPin className="h-5 w-5 text-gold" />
                  <input 
                    type="text" 
                    placeholder="Enter Pincode" 
                    className="flex-1 bg-transparent border-none focus:ring-0 text-foreground placeholder:text-muted-foreground/50 outline-none font-medium" 
                    value={pincode} 
                    onChange={(e) => setPincode(e.target.value)} 
                    data-testid="input-pincode"
                  />
                  <span className="text-gold text-xs font-medium animate-pulse">
                    {pincode.length === 6 ? "Delivery By Mon, Jan 26" : ""}
                  </span>
                </div>
              </div>

              <div className="border-t border-border pt-10">
                <Accordion type="single" collapsible defaultValue="description" className="w-full">
                  <AccordionItem value="description" className="border-b border-border">
                    <AccordionTrigger className="hover:no-underline hover:text-gold py-4 text-base font-serif font-bold">
                      Product Description
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed pb-6 text-sm">
                      <div className="space-y-4">
                        <div dangerouslySetInnerHTML={{ __html: displayDescription || "" }} />
                        <p>Crafted with precision and care, this piece exemplifies the legacy of Twinkle Star Gold & Diamonds. Each curve and facet is designed to reflect light and capture attention.</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="specifications" className="border-b border-border">
                    <AccordionTrigger className="hover:no-underline hover:text-gold py-4 text-base font-serif font-bold">
                      Specifications
                    </AccordionTrigger>
                    <AccordionContent className="pb-6">
                      <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">SKU</p>
                          <p className="text-sm font-bold text-foreground">{displaySKU}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Net Weight (gms)</p>
                          <p className="text-sm font-bold text-foreground">{displayWeight}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Purity</p>
                          <p className="text-sm font-bold text-foreground">{product.purity}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Metal</p>
                          <p className="text-sm font-bold text-foreground">{product.category}</p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="shipping" className="border-none">
                    <AccordionTrigger className="hover:no-underline hover:text-gold py-4 text-base font-serif font-bold">
                      Shipping & Returns
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed pb-6 text-sm">
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <p className="text-foreground font-bold text-xs uppercase tracking-wider">Shipping Timelines</p>
                          <p>Dispatch within 24-48 hours. Expected delivery within 5-7 business days across India.</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-foreground font-bold text-xs uppercase tracking-wider">Return Policy</p>
                          <p>We offer a 7-day easy return policy for unused products in their original packaging with tags intact.</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-foreground font-bold text-xs uppercase tracking-wider">Warranty Info</p>
                          <p>All products come with a Certificate of Authenticity and 1-year manufacturing warranty.</p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>

          <div className="mt-16">
            <h2 className="text-2xl font-serif font-bold mb-8 text-foreground">You May Also Like</h2>
            <YouMayAlsoLike productId={product.id} category={product.category} />
          </div>

          <RecentlyViewedCarousel currentProductId={product.id} />
        </div>
      </div>
    </Layout>
  );
}

