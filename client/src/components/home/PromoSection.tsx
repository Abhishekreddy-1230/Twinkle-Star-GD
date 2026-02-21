import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Star, Sparkles } from "lucide-react";
import goldBarLotus from "@/assets/promo/gold-bar-lotus.png";
import goldCoinLakshmi from "@/assets/promo/gold-coin-lakshmi.png";
import goldCoinBird from "@/assets/promo/gold-coin-bird.png";

export function PromoSection() {
  const coupons = [
    { weight: "1 gm", code: "PURE200", weight2: "10 gm", code2: "PURE1750" },
    { weight: "2 gm", code: "PURE400", weight2: "20 gm", code2: "PURE3000" },
    { weight: "5 gm", code: "PURE1000", weight2: "50 gm", code2: "PURE4000" },
    { weight: "8 gm", code: "PURE1200", weight2: "100 gm", code2: "PURE7500" },
  ];

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Premium Animated Backdrop */}
      <div className="absolute inset-0 z-0">
        {/* Deep Navy-to-Black Gradient Base */}
        <div className="absolute inset-0 bg-[#030a12]" />
        <div className="absolute inset-0 animate-[gradientFlow_25s_ease-in-out_infinite]" 
             style={{ background: 'linear-gradient(160deg, #030a12 0%, #081426 30%, #0A1A2F 50%, #081426 70%, #030a12 100%)', backgroundSize: '400% 400%' }} />
        
        {/* Glowing Gold Reflections */}
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[700px] rounded-full blur-[200px] animate-[bloomPulse_10s_ease-in-out_infinite]" 
             style={{ background: 'radial-gradient(ellipse, rgba(212,175,55,0.25) 0%, rgba(212,175,55,0.1) 50%, transparent 70%)' }} />
        <div className="absolute top-1/2 right-1/4 translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full blur-[180px] animate-[bloomPulse_12s_ease-in-out_infinite]" 
             style={{ background: 'radial-gradient(ellipse, rgba(212,175,55,0.2) 0%, transparent 60%)', animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] animate-[bloomPulse_8s_ease-in-out_infinite]" 
             style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.3) 0%, transparent 60%)', animationDelay: '1.5s' }} />
        
        {/* Depth Motion Layer */}
        <div className="absolute inset-0 opacity-50" 
             style={{ backgroundImage: 'radial-gradient(ellipse at 20% 30%, rgba(212,175,55,0.12) 0%, transparent 40%), radial-gradient(ellipse at 80% 70%, rgba(212,175,55,0.1) 0%, transparent 40%)' }} />
        
        {/* Animated Shimmer Sweep */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -left-full top-0 w-full h-full animate-[cinematicSweep_18s_ease-in-out_infinite]" 
               style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.1), rgba(255,255,255,0.04), transparent)' }} />
          <div className="absolute -left-full top-0 w-2/3 h-full animate-[cinematicSweep_24s_ease-in-out_infinite]" 
               style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.06), transparent)', animationDelay: '6s' }} />
        </div>
        
        {/* Floating Sparkle Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-1 h-1 bg-gold/85 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.7)] animate-[particleFloat_14s_linear_infinite]" style={{ top: '12%', left: '10%' }} />
          <div className="absolute w-1.5 h-1.5 bg-white/70 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)] animate-[particleFloat_16s_linear_infinite]" style={{ top: '25%', right: '15%', animationDelay: '-4s' }} />
          <div className="absolute w-0.5 h-0.5 bg-gold/70 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.5)] animate-[particleFloat_12s_linear_infinite]" style={{ top: '40%', left: '5%', animationDelay: '-7s' }} />
          <div className="absolute w-1 h-1 bg-gold/80 rounded-full shadow-[0_0_6px_rgba(212,175,55,0.6)] animate-[particleFloat_18s_linear_infinite]" style={{ top: '55%', right: '8%', animationDelay: '-2s' }} />
          <div className="absolute w-1.5 h-1.5 bg-white/60 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)] animate-[particleFloat_20s_linear_infinite]" style={{ top: '70%', left: '20%', animationDelay: '-10s' }} />
          <div className="absolute w-0.5 h-0.5 bg-gold/65 rounded-full shadow-[0_0_4px_rgba(212,175,55,0.4)] animate-[particleFloat_15s_linear_infinite]" style={{ bottom: '20%', right: '25%', animationDelay: '-5s' }} />
        </div>
        
        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(3,10,18,0.5)_70%,rgba(3,10,18,0.9)_100%)]" />
      </div>

      <div className="container relative z-10 mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Content: Text & Table */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6 md:space-y-10"
          >
            <div className="space-y-4">
              <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight text-white">
                INDIA’S <span className="text-gradient-gold">PUREST GOLD</span> <br className="hidden md:block" />
                WITH 999.9+ PURITY
              </h2>
              <div className="space-y-2">
                <p className="text-lg md:text-xl text-gold/80 font-light">
                  Globally 100% Certified — LBMA Accredited Gold & Silver
                </p>
                <div className="inline-block px-4 py-1 bg-gold/10 border border-gold/20 rounded-sm">
                  <p className="text-xs md:text-sm text-gold uppercase tracking-wider font-medium">
                    Voted as One of India’s Most Trusted Precious Metal Brands
                  </p>
                </div>
              </div>
            </div>

            {/* Coupon Table */}
            <div className="overflow-x-auto rounded-lg border border-gold/20 bg-black/40 backdrop-blur-md shadow-2xl">
              <table className="w-full text-left border-collapse min-w-[400px] md:min-w-full">
                <thead>
                  <tr className="bg-gold/10 border-b border-gold/20">
                    <th className="px-3 md:px-6 py-3 md:py-4 text-[10px] md:text-xs uppercase tracking-widest text-gold font-bold">GOLD (gm)</th>
                    <th className="px-3 md:px-6 py-3 md:py-4 text-[10px] md:text-xs uppercase tracking-widest text-gold font-bold">COUPON</th>
                    <th className="px-3 md:px-6 py-3 md:py-4 text-[10px] md:text-xs uppercase tracking-widest text-gold font-bold">GOLD (gm)</th>
                    <th className="px-3 md:px-6 py-3 md:py-4 text-[10px] md:text-xs uppercase tracking-widest text-gold font-bold">COUPON</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {coupons.map((row, idx) => (
                    <motion.tr 
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="hover:bg-gold/5 transition-colors"
                    >
                      <td className="px-3 md:px-6 py-3 md:py-4 text-xs md:text-sm text-white font-medium">{row.weight}</td>
                      <td className="px-3 md:px-6 py-3 md:py-4 text-xs md:text-sm text-gold font-mono font-bold">{row.code}</td>
                      <td className="px-3 md:px-6 py-3 md:py-4 text-xs md:text-sm text-white font-medium">{row.weight2}</td>
                      <td className="px-3 md:px-6 py-3 md:py-4 text-xs md:text-sm text-gold font-mono font-bold">{row.code2}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center md:justify-start">
              <Link href="/products" className="w-[90%] md:w-auto">
                <Button size="lg" className="w-full md:min-w-[200px] bg-gold text-black hover:bg-gold-light text-lg font-bold shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] transition-all">
                  BUY NOW
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right Content: 3D Products */}
          <div className="relative h-[300px] md:h-[500px] flex items-center justify-center">
            {/* Floating Gold Bar */}
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 2, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="absolute z-20 w-32 md:w-64 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
              <img src={goldBarLotus} alt="Gold Bar Lotus" className="w-full h-auto rounded-lg shadow-2xl" />
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none animate-shine" />
            </motion.div>

            {/* Floating Lakshmi Coin */}
            <motion.div
              animate={{ 
                y: [10, -10, 10],
                x: [0, 5, 0]
              }}
              transition={{ 
                duration: 5, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 0.5
              }}
              className="absolute z-10 -left-2 md:left-0 top-1/2 -translate-y-1/2 w-24 md:w-44 drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
            >
              <img src={goldCoinLakshmi} alt="Lakshmi Gold Coin" className="w-full h-auto rounded-full" />
            </motion.div>

            {/* Floating Bird Coin */}
            <motion.div
              animate={{ 
                y: [-5, 15, -5],
                x: [0, -5, 0]
              }}
              transition={{ 
                duration: 7, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 1
              }}
              className="absolute z-30 -right-2 md:right-0 bottom-4 md:bottom-12 w-20 md:w-40 drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
            >
              <img src={goldCoinBird} alt="Bird Gold Coin" className="w-full h-auto rounded-full" />
            </motion.div>

            {/* Decorative Sparkles */}
            <div className="absolute inset-0 pointer-events-none">
              <Sparkles className="absolute top-10 right-10 text-gold/20 w-8 h-8 animate-pulse" />
              <Star className="absolute bottom-20 left-10 text-gold/10 w-6 h-6 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
