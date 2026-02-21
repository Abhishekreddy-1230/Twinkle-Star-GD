import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ShopProvider } from "@/lib/ShopContext";
import { CartProvider } from "@/lib/CartContext";
import { RecentProductsProvider } from "@/lib/RecentProductsContext";
import { WhatsAppChat } from "@/components/WhatsAppChat";
import { ScrollToTop } from "@/components/ScrollToTop";
import { RouteScrollReset } from "@/components/RouteScrollReset";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Contact from "@/pages/Contact";
import Cart from "@/pages/Cart";
import Admin from "@/pages/Admin";
import AdminOrders from "@/pages/AdminOrders";
import Wishlist from "@/pages/Wishlist";
import About from "@/pages/About";
import Checkout from "@/pages/Checkout";
import Orders from "@/pages/Orders";
import Profile from "@/pages/Profile";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import RefundPolicy from "@/pages/RefundPolicy";
import TermsConditions from "@/pages/TermsConditions";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/contact" component={Contact} />
      <Route path="/cart" component={Cart} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/profile" component={Profile} />
      <Route path="/profile/orders" component={Orders} />
      <Route path="/admin" component={Admin} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/wishlist" component={Wishlist} />
      <Route path="/about" component={About} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/refund-policy" component={RefundPolicy} />
      <Route path="/terms-conditions" component={TermsConditions} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ShopProvider>
        <RecentProductsProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <RouteScrollReset />
              <Router />
              <ScrollToTop />
              <WhatsAppChat hideOnPaths={[]} />
            </TooltipProvider>
          </CartProvider>
        </RecentProductsProvider>
      </ShopProvider>
    </QueryClientProvider>
  );
}

export default App;
