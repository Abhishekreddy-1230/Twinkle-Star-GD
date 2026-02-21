import { Layout } from "@/components/layout/Layout";
import { useShop } from "@/lib/ShopContext";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Truck, CreditCard, Star, Award, Sparkles } from "lucide-react";
import heroBg from "@assets/generated_images/luxury_dark_hero_background_with_gold_dust.png";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { FaqSection } from "@/components/home/FaqSection";
import { PromoSection } from "@/components/home/PromoSection";
import type { Product } from "@shared/schema";

interface GoldRate {
  gold24kPer10g: number;
  gold22kPer10g: number;
  silverPer1kg: number;
}

interface BestSellerWithProduct {
  id: string;
  productId: string;
  position: number;
  active: boolean;
  product: Product;
}

export default function Home() {
  const { products } = useShop();
  
  const { data: goldRate } = useQuery<GoldRate>({
    queryKey: ['/api/rates/latest'],
    refetchInterval: 60000,
  });

  const { data: bestSellersData } = useQuery<BestSellerWithProduct[]>({
    queryKey: ['/api/best-sellers'],
  });

  // Use best sellers from API if available, otherwise fallback to first 4 products
  const displayProducts = bestSellersData && bestSellersData.length > 0
    ? bestSellersData.map(bs => bs.product)
    : products.slice(0, 4);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Cinematic Luxury Animated Background */}
        <div className="absolute inset-0 z-0">
          {/* Deep Royal Navy Base - Darker & Richer */}
          <div className="absolute inset-0 bg-[#040d18]" />
          
          {/* Animated Gradient Flow */}
          <div className="absolute inset-0 animate-[gradientFlow_20s_ease-in-out_infinite]" 
               style={{ background: 'linear-gradient(135deg, #040d18 0%, #081426 25%, #0A1A2F 50%, #0F2440 75%, #081426 100%)', backgroundSize: '400% 400%' }} />
          
          {/* Velvet Texture Overlay */}
          <div className="absolute inset-0 opacity-40" 
               style={{ backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(212,175,55,0.08) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(212,175,55,0.06) 0%, transparent 50%)' }} />
          
          {/* Animated Gold Light Streaks */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 left-[15%] w-[2px] h-full opacity-0 animate-[lightStreak_8s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,175,55,0.4), transparent)' }} />
            <div className="absolute top-0 left-[35%] w-[1px] h-full opacity-0 animate-[lightStreak_10s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,175,55,0.3), transparent)', animationDelay: '2s' }} />
            <div className="absolute top-0 left-1/2 w-[3px] h-full opacity-0 animate-[lightStreak_7s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,175,55,0.5), transparent)', animationDelay: '1s' }} />
            <div className="absolute top-0 right-[30%] w-[1px] h-full opacity-0 animate-[lightStreak_9s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,175,55,0.35), transparent)', animationDelay: '3s' }} />
            <div className="absolute top-0 right-[15%] w-[2px] h-full opacity-0 animate-[lightStreak_11s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,175,55,0.25), transparent)', animationDelay: '4s' }} />
          </div>
          
          {/* Central Light Bloom - Breathing Effect */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1400px] h-[1400px] rounded-full blur-[300px] animate-[bloomPulse_12s_ease-in-out_infinite]" 
               style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.2) 0%, rgba(212,175,55,0.1) 40%, transparent 70%)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[150px] animate-[bloomPulse_8s_ease-in-out_infinite]" 
               style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.3) 0%, rgba(212,175,55,0.15) 50%, transparent 70%)', animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-[80px] animate-[bloomPulse_6s_ease-in-out_infinite]" 
               style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.35) 0%, transparent 60%)', animationDelay: '1s' }} />
          
          {/* Floating Sparkle Particles - Depth Effect */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute w-1 h-1 bg-gold/90 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.8)] animate-[particleFloat_15s_linear_infinite]" style={{ top: '10%', left: '8%' }} />
            <div className="absolute w-1.5 h-1.5 bg-white/80 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.6)] animate-[particleFloat_18s_linear_infinite]" style={{ top: '20%', left: '25%', animationDelay: '-3s' }} />
            <div className="absolute w-0.5 h-0.5 bg-gold/70 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.6)] animate-[particleFloat_12s_linear_infinite]" style={{ top: '15%', right: '20%', animationDelay: '-5s' }} />
            <div className="absolute w-1 h-1 bg-gold/85 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.7)] animate-[particleFloat_20s_linear_infinite]" style={{ top: '35%', left: '5%', animationDelay: '-8s' }} />
            <div className="absolute w-1.5 h-1.5 bg-white/70 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)] animate-[particleFloat_16s_linear_infinite]" style={{ top: '45%', right: '8%', animationDelay: '-2s' }} />
            <div className="absolute w-0.5 h-0.5 bg-gold/75 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.5)] animate-[particleFloat_14s_linear_infinite]" style={{ top: '60%', left: '15%', animationDelay: '-10s' }} />
            <div className="absolute w-1 h-1 bg-gold/80 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.6)] animate-[particleFloat_17s_linear_infinite]" style={{ top: '70%', right: '25%', animationDelay: '-7s' }} />
            <div className="absolute w-1.5 h-1.5 bg-white/60 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)] animate-[particleFloat_19s_linear_infinite]" style={{ top: '80%', left: '30%', animationDelay: '-12s' }} />
            <div className="absolute w-0.5 h-0.5 bg-gold/65 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.4)] animate-[particleFloat_13s_linear_infinite]" style={{ top: '25%', right: '35%', animationDelay: '-4s' }} />
            <div className="absolute w-1 h-1 bg-gold/75 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.5)] animate-[particleFloat_21s_linear_infinite]" style={{ top: '55%', left: '85%', animationDelay: '-6s' }} />
            <div className="absolute w-1.5 h-1.5 bg-white/50 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.3)] animate-[particleFloat_22s_linear_infinite]" style={{ bottom: '15%', right: '10%', animationDelay: '-9s' }} />
            <div className="absolute w-0.5 h-0.5 bg-gold/60 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.3)] animate-[particleFloat_11s_linear_infinite]" style={{ bottom: '25%', left: '40%', animationDelay: '-1s' }} />
          </div>
          
          {/* Cinematic Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(4,13,24,0.4)_60%,rgba(4,13,24,0.8)_100%)]" />
          
          {/* Slow Cinematic Light Sweep */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -left-full top-0 w-2/3 h-full animate-[cinematicSweep_20s_ease-in-out_infinite]" 
                 style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.08), rgba(255,255,255,0.03), transparent)' }} />
          </div>
        </div>

        {/* Content */}
        <div className="container relative z-10 px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-3 py-1 mb-4 border border-gold/30 rounded-full text-xs tracking-[0.3em] text-gold uppercase bg-black/30 backdrop-blur-sm">
                EST. 2025
              </span>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight text-white mb-4">
                A Universe of <span className="text-gradient-gold">Luxury</span>, <br />
                Crafted Just for You
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
                Discover our exquisite collection of certified gold and diamond jewelry, designed for those who appreciate the finer things in life.
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Link href="/products">
                <Button size="lg" className="bg-gold text-black hover:bg-gold-light min-w-[160px] text-base">
                  Shop Collection
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:border-white/40 min-w-[160px] text-base">
                  Contact and Export
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Right Side Feature (Mockup of Premium Cost Ratio Box) */}
          <div className="lg:col-span-5 hidden lg:block">
            <motion.div 
              className="relative bg-black/40 backdrop-blur-xl border border-gold/20 p-8 rounded-lg max-w-md mx-auto"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-gold/20 to-transparent rounded-lg blur opacity-20" />
              <h3 className="text-xl font-serif text-white mb-6 flex items-center gap-2">
                <Star className="text-gold fill-gold h-5 w-5" />
                Today's Gold Rate
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-muted-foreground">24K Gold (10g)</span>
                  <span className="text-xl font-medium text-gold" data-testid="text-gold-24k">₹{(goldRate?.gold24kPer10g || 76500).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-muted-foreground">22K Gold (10g)</span>
                  <span className="text-xl font-medium text-gold" data-testid="text-gold-22k">₹{(goldRate?.gold22kPer10g || 70150).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-muted-foreground">Silver (1kg)</span>
                  <span className="text-xl font-medium text-white" data-testid="text-silver">₹{(goldRate?.silverPer1kg || 88000).toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Live Market Update</p>
                <span className="inline-flex items-center gap-1.5 text-green-400 text-sm font-medium">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  Market Open
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Luxury Promo Section */}
      <PromoSection />

      {/* Trust Indicators */}
      <section className="py-12 border-y border-white/5 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center gap-3 p-4">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-2">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-serif font-medium">999.9 Purest</h3>
              <p className="text-sm text-muted-foreground">Crafted in flawless 24K, delivering the highest standard of 999.9 pure gold and silver</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 border-l border-r border-transparent md:border-white/5">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-2">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-serif font-medium">Accredited</h3>
              <p className="text-sm text-muted-foreground">Internationally recognized for excellence, our gold meets global benchmarks set by the London Bullion Market Association (LBMA)</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-4">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-2">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-serif font-medium">Craftsmanship</h3>
              <p className="text-sm text-muted-foreground">Every creation reflects timeless design—rooted in heritage and elevated by refined Swiss craftsmanship</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Our Collections</h2>
            <p className="text-muted-foreground">Explore our diverse range of precious metals and stones</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Gold', cat: 'Gold' },
              { name: 'Silver', cat: 'Silver' },
              { name: 'Diamonds', cat: 'Diamond' },
              { name: 'Jewellery', cat: 'Jewellery' }
            ].map((collection, i) => {
              const categoryProducts = products.filter(p => p.category === collection.cat);
              const bgImage = (categoryProducts[0] as any)?.images?.[0] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800';
              
              return (
                <Link 
                  key={i}
                  href={`/products?category=${encodeURIComponent(collection.cat)}`}
                  className="group relative h-80 overflow-hidden rounded-sm cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-900 transition-transform duration-700 group-hover:scale-110">
                    <img 
                      src={bgImage}
                      alt={collection.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                  <div className="absolute bottom-0 left-0 w-full p-6">
                    <h3 className="text-xl font-serif text-white mb-2">{collection.name}</h3>
                    <span className="inline-flex items-center text-sm text-gold font-medium opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                      Explore <ArrowRight className="ml-2 h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <span className="text-gold text-xs tracking-[0.2em] uppercase font-bold mb-2 block">Handpicked For You</span>
              <h2 className="text-3xl md:text-4xl font-display font-bold">Best Sellers</h2>
            </div>
            <Link href="/products">
              <Button variant="outline" className="hover:bg-gold hover:text-black hover:border-gold transition-colors">
                View All Products
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <TestimonialsCarousel />

      {/* FAQs */}
      <FaqSection />
    </Layout>
  );
}
