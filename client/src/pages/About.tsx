import { Layout } from "@/components/layout/Layout";
import { motion, useReducedMotion } from "framer-motion";
import { Shield, Sparkles, Eye, Award, Gem, Heart, Star } from "lucide-react";

function FadeInSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const shouldReduceMotion = useReducedMotion();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </motion.div>
  );
}

export default function About() {
  const values = [
    {
      icon: Shield,
      title: "Purity",
      description: "Every creation reflects the highest standards of 999.9+ purity — crafted with precision, authenticity, and trust."
    },
    {
      icon: Eye,
      title: "Transparency",
      description: "From certified materials to clear pricing and secure payments, we believe in honesty at every step."
    },
    {
      icon: Sparkles,
      title: "Craftsmanship",
      description: "Blending timeless design with refined artistry to deliver elegant gold and diamond pieces made to last."
    }
  ];

  const highlights = [
    {
      icon: Award,
      title: "40+ Years Legacy",
      description: "Trusted by generations of families since 1985"
    },
    {
      icon: Gem,
      title: "Expert Craftsmen",
      description: "Master artisans with decades of experience"
    },
    {
      icon: Heart,
      title: "Customer First",
      description: "Personalized service and lifetime support"
    },
    {
      icon: Star,
      title: "Premium Selection",
      description: "Curated collection of finest jewelry"
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-32 pb-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
          <div className="absolute inset-0 opacity-40">
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gold/3 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />
          </div>
          {/* Shimmer Effect */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05),transparent_70%)] animate-shimmer" />
        </div>

        <div className="container relative z-10 px-4 text-center">
          <FadeInSection>
            <span className="inline-block px-6 py-2 mb-8 border border-gold/20 rounded-full text-[10px] tracking-[0.4em] text-gold uppercase bg-black/40 backdrop-blur-md shadow-2xl">
              OUR HERITAGE
            </span>
          </FadeInSection>
          
          <FadeInSection delay={0.2}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold leading-[1.1] mb-8 tracking-tight" data-testid="text-about-heading">
              A LEGACY OF <span className="text-gradient-gold drop-shadow-2xl">RADIANCE</span>
            </h1>
            <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-gold/50 to-transparent mx-auto mb-10" />
          </FadeInSection>
          
          <FadeInSection delay={0.4}>
            <p className="text-xl md:text-2xl text-muted-foreground/80 max-w-3xl mx-auto font-sans font-light leading-[1.8] tracking-wide">
              Where your world shines brightest. TwinkleStar has been the symbol of purity, transforming the world’s finest gold and diamonds into treasures cherished by generations.
            </p>
          </FadeInSection>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-32">
            {/* Section 1: Established 2025 */}
            <div className="relative group">
              <div className="absolute -inset-10 bg-gold/5 rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <FadeInSection>
                <div className="text-center relative z-10">
                  <span className="text-gold/60 text-[10px] tracking-[0.3em] uppercase font-bold mb-4 block">ESTABLISHED 2025</span>
                  <h2 className="text-4xl md:text-5xl font-display font-bold mb-8 text-gradient-gold tracking-tight">A NEW STAR IS BORN</h2>
                  <div className="h-[1px] w-24 bg-gold/30 mx-auto mb-8" />
                  <p className="text-xl text-muted-foreground/90 leading-[1.8] font-sans font-light max-w-3xl mx-auto">
                    TwinkleStar Gold & Diamonds rises with a singular vision: to craft the treasures of tomorrow. Based in Hyderabad, we blend modern artistry with the timeless symbol of purity, inviting you to be part of our journey from the very first sparkle. This is where your legacy begins.
                  </p>
                </div>
              </FadeInSection>
            </div>

            {/* Section 2: Reach for the Stars */}
            <div className="relative group">
              <div className="absolute -inset-10 bg-gold/5 rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <FadeInSection delay={0.2}>
                <div className="text-center relative z-10">
                  <h2 className="text-4xl md:text-5xl font-display font-bold mb-8 text-gradient-gold tracking-tight">REACH FOR THE STARS</h2>
                  <div className="h-[1px] w-24 bg-gold/30 mx-auto mb-8" />
                  <p className="text-xl text-muted-foreground/90 leading-[1.8] font-sans font-light max-w-3xl mx-auto">
                    We are here to guide you toward your perfect shine. Whether you wish to visit our showroom or discuss a custom creation, let us make your experience with TwinkleStar unforgettable.
                  </p>
                </div>
              </FadeInSection>
            </div>
          </div>
        </div>
      </section>

      {/* What We Stand For */}
      <section className="py-32 bg-card/30 backdrop-blur-sm border-y border-gold/10">
        <div className="container mx-auto px-4">
          <FadeInSection>
            <div className="text-center mb-24">
              <span className="text-gold/60 text-[10px] tracking-[0.3em] uppercase font-bold mb-4 block">OUR CORE VALUES</span>
              <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 text-gradient-gold">What We Stand For</h2>
              <div className="h-[1px] w-32 bg-gold/30 mx-auto mb-6" />
              <p className="text-muted-foreground/80 max-w-2xl mx-auto text-lg font-sans font-light leading-relaxed">
                The principles that guide our craft and define our relationship with every customer
              </p>
            </div>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <FadeInSection key={value.title} delay={index * 0.2}>
                <div 
                  className="group relative p-10 bg-background/40 border border-gold/10 rounded-2xl transition-all duration-500 hover:border-gold/30 hover:-translate-y-2 shadow-xl overflow-hidden"
                  data-testid={`card-value-${index}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-8 group-hover:scale-110 group-hover:bg-gold/20 transition-all duration-500">
                      <value.icon className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-display font-bold mb-4 text-gold/90">{value.title}</h3>
                    <p className="text-muted-foreground/80 text-base leading-[1.8] font-sans font-light">{value.description}</p>
                  </div>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/10 to-transparent" />
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <FadeInSection>
              <div className="text-center mb-24">
                <span className="text-gold/60 text-[10px] tracking-[0.3em] uppercase font-bold mb-4 block">UNCOMPROMISING EXCELLENCE</span>
                <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 text-gradient-gold">Craftsmanship & Quality</h2>
                <div className="h-[1px] w-32 bg-gold/30 mx-auto" />
              </div>
            </FadeInSection>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <FadeInSection delay={0.2}>
                <div className="space-y-10">
                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold flex-shrink-0 group-hover:bg-gold/20 transition-all duration-500 shadow-lg">
                      <Gem className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-display font-bold mb-3 text-gold/90">Gold Excellence</h4>
                      <p className="text-muted-foreground/80 text-base leading-[1.8] font-sans font-light">
                        Every piece is crafted using the finest precious metals, refined with precision to achieve unmatched brilliance and lasting value.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold flex-shrink-0 group-hover:bg-gold/20 transition-all duration-500 shadow-lg">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-display font-bold mb-3 text-gold/90">Precision Crafting</h4>
                      <p className="text-muted-foreground/80 text-base leading-[1.8] font-sans font-light">
                        Blending modern techniques with timeless artistry, each creation is shaped with attention to detail and flawless finishing.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold flex-shrink-0 group-hover:bg-gold/20 transition-all duration-500 shadow-lg">
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-display font-bold mb-3 text-gold/90">Certified Quality</h4>
                      <p className="text-muted-foreground/80 text-base leading-[1.8] font-sans font-light">
                        Our gold and diamonds go through strict quality checks and global certification standards to ensure complete authenticity and trust.
                      </p>
                    </div>
                  </div>
                </div>
              </FadeInSection>

              <FadeInSection delay={0.4}>
                <div className="relative p-1">
                  <div className="absolute -inset-4 bg-gradient-to-r from-gold/20 via-transparent to-gold/20 rounded-[2.5rem] blur-2xl opacity-50 animate-pulse" />
                  <div className="relative bg-card/80 backdrop-blur-xl border border-gold/20 rounded-[2rem] p-12 text-center shadow-2xl">
                    <div className="text-7xl md:text-8xl font-display font-bold text-gradient-gold mb-6 drop-shadow-xl">40+</div>
                    <p className="text-2xl font-display font-bold text-foreground mb-4 tracking-tight">Years of Excellence</p>
                    <div className="h-[1px] w-16 bg-gold/30 mx-auto mb-4" />
                    <p className="text-muted-foreground/80 font-sans font-light leading-relaxed">LBMA is trusted by over 30+ countries world wide</p>
                  </div>
                </div>
              </FadeInSection>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-32 bg-card/20 border-t border-gold/10">
        <div className="container mx-auto px-4">
          <FadeInSection>
            <div className="text-center mb-24">
              <span className="text-gold/60 text-[10px] tracking-[0.3em] uppercase font-bold mb-4 block">THE DIFFERENCE</span>
              <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 text-gradient-gold">Why Choose Twinkle Star</h2>
              <div className="h-[1px] w-32 bg-gold/30 mx-auto" />
            </div>
          </FadeInSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-6xl mx-auto">
            {highlights.map((item, index) => (
              <FadeInSection key={item.title} delay={index * 0.15}>
                <div 
                  className="text-center p-8 group transition-all duration-500 hover:scale-105"
                  data-testid={`card-highlight-${index}`}
                >
                  <div className="w-20 h-20 rounded-full bg-gold/10 flex items-center justify-center text-gold mx-auto mb-8 group-hover:bg-gold/20 group-hover:rotate-6 transition-all duration-700 shadow-xl border border-gold/5">
                    <item.icon className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-4 text-gold/90">{item.title}</h3>
                  <p className="text-muted-foreground/80 font-sans font-light leading-relaxed">{item.description}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Section */}
      <section className="py-40 bg-background relative overflow-hidden border-t border-gold/10">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold/5 rounded-full blur-[150px]" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <FadeInSection>
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gold/10 mb-12 shadow-inner border border-gold/10 animate-pulse">
                <Star className="h-12 w-12 text-gold fill-gold" />
              </div>
              <blockquote className="text-3xl md:text-5xl font-display font-bold text-foreground/90 mb-10 leading-[1.3] tracking-tight italic">
                “You are the star; our jewelry is the light that honors you. We commit to integrity and craftsmanship, so every diamond and gold reflects your brilliance.”
              </blockquote>
              <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-8" />
              <p className="text-gold font-display text-xl tracking-[0.4em] uppercase font-bold">THE TWINKLE STAR PROMISE</p>
            </div>
          </FadeInSection>
        </div>
      </section>
    </Layout>
  );
}
