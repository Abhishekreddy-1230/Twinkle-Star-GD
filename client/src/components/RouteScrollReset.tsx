import { useEffect } from "react";
import { useLocation } from "wouter";

export function RouteScrollReset() {
  const [location] = useLocation();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "instant"
    });
  }, [location]);

  return null;
}
