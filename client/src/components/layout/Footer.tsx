import { Link } from "wouter";
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  return (
    <footer className="bg-card border-t border-gold/20 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-display font-bold text-gradient-gold mb-2">TWINKLE STAR</h3>
              <p className="text-xs tracking-[0.3em] text-muted-foreground uppercase">Gold & Diamonds</p>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Upholding the unified global market standards set by the LBMA since 1987.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" size="icon" className="rounded-full hover:border-gold hover:text-gold transition-colors">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full hover:border-gold hover:text-gold transition-colors">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full hover:border-gold hover:text-gold transition-colors">
                <Twitter className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { name: "About Us", href: "/about" },
                { name: "Contact Us", href: "/contact" },
                { name: "Privacy Policy", href: "/privacy-policy" },
                { name: "Refund & Cancellation", href: "/refund-policy" },
                { name: "Terms & Conditions", href: "/terms-conditions" }
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-muted-foreground hover:text-gold transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-muted-foreground">
                <MapPin className="h-5 w-5 text-gold shrink-0 mt-1" />
                <span>Flat No 103 My Adobe The Sirius, Suryodaya Colony, Bandlaguda Jagir, Hyderabad – 500086</span>
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-5 w-5 text-gold shrink-0" />
                <span>9592474849</span>
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <Mail className="h-5 w-5 text-gold shrink-0" />
                <span>twinklestargd@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">Newsletter</h4>
            <p className="text-muted-foreground mb-4">Subscribe to receive updates on new collections and special offers.</p>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <Input 
                placeholder="Your Email Address" 
                className="bg-background/50 border-border focus:border-gold transition-colors"
              />
              <Button className="w-full bg-gold text-black hover:bg-gold-light font-medium">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2025 Twinkle Star Gold & Diamonds. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              LBMA Unified
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              MMTC Certified
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
