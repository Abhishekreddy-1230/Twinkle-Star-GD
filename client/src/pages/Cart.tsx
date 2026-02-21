import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/CartContext";

export default function Cart() {
  const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();
  const [, navigate] = useLocation();

  const subtotal = cartTotal;
  const tax = subtotal * 0.03;
  const total = subtotal + tax;

  const productThumbnail = (product: any) => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    return "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800";
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 pb-32 md:pb-12">
        <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-cart-title">Shopping Cart ({cartItems.length})</h1>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              {cartItems.map((item) => (
                <div key={item.product.id} className="flex gap-4 p-4 bg-card border border-white/5 rounded-lg" data-testid={`cart-item-${item.product.id}`}>
                  <div className="w-24 h-24 bg-secondary/20 rounded-sm overflow-hidden shrink-0">
                    <img src={productThumbnail(item.product)} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-serif font-medium text-lg" data-testid={`text-item-name-${item.product.id}`}>{item.product.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.product.purity} | {item.product.weight}</p>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                        data-testid={`button-remove-${item.product.id}`}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                    
                    <div className="flex justify-between items-end">
                      <div className="flex items-center border border-input rounded h-8">
                        <button 
                          className="px-2 hover:bg-white/5 h-full"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          data-testid={`button-decrease-${item.product.id}`}
                        >-</button>
                        <span className="px-3 text-sm" data-testid={`text-quantity-${item.product.id}`}>{item.quantity}</span>
                        <button 
                          className="px-2 hover:bg-white/5 h-full"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          data-testid={`button-increase-${item.product.id}`}
                        >+</button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gold" data-testid={`text-item-total-${item.product.id}`}>₹{(item.product.price * item.quantity).toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">₹{item.product.price.toLocaleString()} / unit</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="flex items-center gap-2 text-sm text-green-400 bg-green-400/10 p-3 rounded border border-green-400/20">
                <ShieldCheck className="h-4 w-4" />
                Your order is eligible for free insured shipping and 100% purchase protection.
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-card border border-white/5 rounded-lg p-6 sticky top-24">
                <h2 className="font-serif font-bold text-xl mb-6">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span data-testid="text-subtotal">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST (3%)</span>
                    <span data-testid="text-tax">₹{tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-green-400">Free</span>
                  </div>
                </div>
                
                <Separator className="mb-4 bg-white/10" />
                
                <div className="flex justify-between font-bold text-xl mb-8">
                  <span>Total</span>
                  <span className="text-gold" data-testid="text-total">₹{total.toLocaleString()}</span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex gap-2">
                    <Input placeholder="Coupon Code" data-testid="input-coupon" />
                    <Button variant="outline" data-testid="button-apply-coupon">Apply</Button>
                  </div>
                </div>

                <Button 
                  className="w-full bg-gold text-black hover:bg-gold-light h-12 text-lg font-medium mb-4" 
                  onClick={() => navigate("/checkout")}
                  data-testid="button-checkout"
                >
                  Proceed to Checkout
                </Button>

                {/* Mobile Sticky Button */}
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-md border-t border-border z-[100] lg:hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground uppercase tracking-widest">Total Amount</span>
                    <span className="text-xl font-bold text-gold">₹{total.toLocaleString()}</span>
                  </div>
                  <Button 
                    className="w-full bg-gold text-black hover:bg-gold-light h-12 text-lg font-medium" 
                    onClick={() => navigate("/checkout")}
                    data-testid="button-checkout-sticky"
                  >
                    Checkout Now
                  </Button>
                </div>
                
                <div className="flex justify-center gap-4">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-6 opacity-50 grayscale" />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6 opacity-50 grayscale" />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-6 opacity-50 grayscale" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-dashed border-white/10 rounded-lg">
            <h2 className="text-xl font-serif mb-4">Your cart is empty</h2>
            <Link href="/products">
              <Button className="bg-gold text-black hover:bg-gold-light" data-testid="button-continue-shopping">
                Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
