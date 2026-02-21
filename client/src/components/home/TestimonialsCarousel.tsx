import { useCallback, useEffect, useState, useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

interface Testimonial {
  id: string;
  name: string;
  city?: string;
  rating: number;
  quote: string;
  avatar?: string | null;
}

interface APITestimonial {
  id: string;
  name: string;
  city: string | null;
  rating: number;
  quote: string;
  avatar: string | null;
  visible: boolean;
}

const defaultTestimonials: Testimonial[] = [
  {
    id: "1",
    name: "Priya Sharma",
    city: "Mumbai",
    rating: 5,
    quote: "Absolutely stunning craftsmanship! The diamond necklace I purchased exceeded all my expectations. Truly a piece to treasure.",
    avatar: "",
  },
  {
    id: "2",
    name: "Rajesh Patel",
    city: "Ahmedabad",
    rating: 5,
    quote: "Exceptional quality and service. The gold bangles were exactly as shown, and the packaging was luxurious. Highly recommended!",
    avatar: "",
  },
  {
    id: "3",
    name: "Ananya Reddy",
    city: "Hyderabad",
    rating: 5,
    quote: "TwinkleStar has become my go-to jeweler. Their attention to detail and customer care is unmatched in the industry.",
    avatar: "",
  },
];

export function TestimonialsCarousel() {
  const { data: apiTestimonials } = useQuery<APITestimonial[]>({
    queryKey: ['/api/testimonials'],
  });

  const testimonials: Testimonial[] = useMemo(() => {
    if (apiTestimonials && apiTestimonials.length > 0) {
      return apiTestimonials.map(t => ({
        id: t.id,
        name: t.name,
        city: t.city || undefined,
        rating: t.rating,
        quote: t.quote,
        avatar: t.avatar || undefined,
      }));
    }
    return defaultTestimonials;
  }, [apiTestimonials]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true,
      align: "start",
      slidesToScroll: 1,
    },
    prefersReducedMotion 
      ? [] 
      : [Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Reinitialize carousel when testimonials change
  useEffect(() => {
    if (emblaApi) {
      emblaApi.reInit();
      setScrollSnaps(emblaApi.scrollSnapList());
    }
  }, [emblaApi, testimonials]);

  // Reinitialize carousel on window resize for responsiveness
  useEffect(() => {
    if (!emblaApi) return;
    
    const handleResize = () => {
      emblaApi.reInit();
      setScrollSnaps(emblaApi.scrollSnapList());
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [emblaApi]);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <section className="py-20 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-card/50 via-transparent to-card/50 pointer-events-none" />
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-silver/10 rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6 }}
        >
          <span className="text-gold text-xs tracking-[0.2em] uppercase font-bold mb-2 block">
            Trusted By Thousands
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            What Our Customers Say
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Discover why discerning customers choose TwinkleStar for their precious moments
          </p>
        </motion.div>

        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex touch-pan-y -ml-4">
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.id}
                  className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-4 h-auto"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ 
                      duration: prefersReducedMotion ? 0 : 0.5, 
                      delay: prefersReducedMotion ? 0 : index * 0.1 
                    }}
                    className="h-full py-4"
                  >
                    <div
                      className={cn(
                        "group relative h-full p-8 rounded-sm",
                        "bg-card/80 backdrop-blur-sm",
                        "border border-white/5 hover:border-silver/20",
                        "transition-all duration-500",
                        "hover:shadow-[0_0_30px_rgba(192,192,192,0.08)]",
                        prefersReducedMotion ? "" : "hover:-translate-y-1"
                      )}
                      data-testid={`card-testimonial-${testimonial.id}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-silver/5 via-transparent to-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-sm" />
                      
                      <div className="relative z-10 flex flex-col h-full">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="relative">
                            {testimonial.avatar ? (
                              <img
                                src={testimonial.avatar}
                                alt={testimonial.name}
                                className="w-12 h-12 rounded-full object-cover border-2 border-silver/30"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-silver/20 to-gold/10 border border-silver/30 flex items-center justify-center">
                                <span className="text-sm font-medium text-silver">
                                  {getInitials(testimonial.name)}
                                </span>
                              </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gold rounded-full flex items-center justify-center">
                              <Star className="w-3 h-3 text-black fill-current" />
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-foreground" data-testid={`text-reviewer-name-${testimonial.id}`}>
                              {testimonial.name}
                            </h4>
                            {testimonial.city && (
                              <p className="text-xs text-muted-foreground" data-testid={`text-reviewer-city-${testimonial.id}`}>
                                {testimonial.city}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-0.5 mb-4" data-testid={`rating-${testimonial.id}`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "w-4 h-4",
                                i < testimonial.rating
                                  ? "text-gold fill-gold"
                                  : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                        </div>

                        <p 
                          className="text-sm text-muted-foreground leading-relaxed flex-grow"
                          data-testid={`text-review-${testimonial.id}`}
                        >
                          "{testimonial.quote}"
                        </p>

                        <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
                          <svg
                            className="w-8 h-8 text-gold"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:block">
            <Button
              size="icon"
              variant="ghost"
              onClick={scrollPrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 lg:-translate-x-8 z-20 bg-card/80 backdrop-blur-sm border border-white/10 hover:border-silver/30 hover:bg-card"
              data-testid="button-testimonial-prev"
            >
              <ChevronLeft className="h-5 w-5 text-silver" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={scrollNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 lg:translate-x-8 z-20 bg-card/80 backdrop-blur-sm border border-white/10 hover:border-silver/30 hover:bg-card"
              data-testid="button-testimonial-next"
            >
              <ChevronRight className="h-5 w-5 text-silver" />
            </Button>
          </div>
        </div>

        <div className="flex justify-center gap-2 mt-8">
          {scrollSnaps.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                index === selectedIndex
                  ? "bg-gold w-6"
                  : "bg-silver/30 hover:bg-silver/50"
              )}
              aria-label={`Go to slide ${index + 1}`}
              data-testid={`button-dot-${index}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
