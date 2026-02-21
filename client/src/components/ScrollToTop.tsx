import { useState, useEffect, useCallback } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 250;

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    setIsVisible(scrollY > SCROLL_THRESHOLD);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollToTop = () => {
    window.scrollTo({ 
      top: 0, 
      behavior: prefersReducedMotion ? "auto" : "smooth" 
    });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      data-testid="button-scroll-to-top"
      className={cn(
        "fixed right-6 z-50",
        "w-12 h-12 rounded-full",
        "bg-card border-2 border-silver/50",
        "flex items-center justify-center",
        "shadow-lg",
        "focus:outline-none focus:ring-2 focus:ring-silver focus:ring-offset-2 focus:ring-offset-background",
        "transition-all duration-300 ease-out",
        prefersReducedMotion ? "" : "hover:shadow-[0_0_15px_rgba(192,192,192,0.4)] hover:-translate-y-0.5",
        "active:scale-95",
        isVisible 
          ? "opacity-100 pointer-events-auto" 
          : "opacity-0 pointer-events-none"
      )}
      style={{
        bottom: "calc(1.5rem + 56px + 14px)",
        transitionProperty: prefersReducedMotion ? "opacity" : "opacity, transform, box-shadow",
      }}
      tabIndex={isVisible ? 0 : -1}
    >
      <ArrowUp 
        className={cn(
          "w-5 h-5 text-silver",
          !prefersReducedMotion && "transition-colors duration-200"
        )} 
        strokeWidth={2.5} 
      />
    </button>
  );
}
