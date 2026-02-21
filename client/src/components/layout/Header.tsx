import { Link, useLocation } from "wouter";
import { ShoppingBag, User, Menu, Heart, LogOut, Package, UserCircle, UserPlus, Shield, ChevronDown } from "lucide-react";
import { useCart } from "@/lib/CartContext";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useShop } from "@/lib/ShopContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface AuthUser {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [location, setLocation] = useLocation();
  const { wishlist } = useShop();
  const { cartCount } = useCart();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const { toast } = useToast();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session", { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated && data.user) {
          setUser(data.user);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Collections", href: "/products" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    if (!loginEmail.trim()) {
      setLoginError("Email is required");
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError("Password is required");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      
      if (res.ok && data.user) {
        setUser(data.user);
        setShowLoginModal(false);
        setLoginEmail("");
        setLoginPassword("");
        toast({ title: "Welcome back!", description: `Logged in as ${data.user.username}` });
      } else {
        setLoginError(data.error || "Invalid credentials");
      }
    } catch {
      setLoginError("Something went wrong. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError("");
    
    if (!signupUsername.trim()) {
      setSignupError("Username is required");
      return;
    }
    if (!signupEmail.trim()) {
      setSignupError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) {
      setSignupError("Please enter a valid email");
      return;
    }
    if (signupPassword.length < 6) {
      setSignupError("Password must be at least 6 characters");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setSignupError("Passwords do not match");
      return;
    }

    setSignupLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          username: signupUsername, 
          email: signupEmail, 
          password: signupPassword 
        }),
      });
      const data = await res.json();
      
      if (res.ok && data.user) {
        setUser(data.user);
        setShowSignupModal(false);
        setSignupUsername("");
        setSignupEmail("");
        setSignupPassword("");
        setSignupConfirmPassword("");
        toast({ title: "Account created!", description: "Welcome to Twinkle Star!" });
      } else {
        setSignupError(data.error || "Registration failed");
      }
    } catch {
      setSignupError("Something went wrong. Please try again.");
    } finally {
      setSignupLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      setUser(null);
      toast({ title: "Logged out", description: "See you soon!" });
      if (location.startsWith("/admin")) {
        setLocation("/");
      }
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Logout failed" });
    }
  };

  const switchToSignup = () => {
    setShowLoginModal(false);
    setLoginEmail("");
    setLoginPassword("");
    setLoginError("");
    setShowSignupModal(true);
  };

  const switchToLogin = () => {
    setShowSignupModal(false);
    setSignupUsername("");
    setSignupEmail("");
    setSignupPassword("");
    setSignupConfirmPassword("");
    setSignupError("");
    setShowLoginModal(true);
  };

  const isAdmin = user?.isAdmin === true;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent",
          scrolled
            ? "bg-background/90 backdrop-blur-md border-border py-3"
            : "bg-transparent py-6"
        )}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-foreground hover:text-gold smooth-transition active:scale-95">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-background/95 backdrop-blur-xl border-r-border/50">
                <div className="flex flex-col gap-10 mt-12">
                  <Link href="/" className="flex flex-col items-center group">
                    <span className="text-2xl font-display font-bold text-gradient-gold tracking-widest">
                      TWINKLE STAR
                    </span>
                    <span className="text-[8px] tracking-[0.4em] text-muted-foreground uppercase group-hover:text-gold smooth-transition">
                      Gold & Diamonds
                    </span>
                  </Link>
                  <nav className="flex flex-col gap-6">
                    {navLinks.map((link) => (
                      <Link
                        key={link.name}
                        href={link.href}
                        className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group"
                      >
                        {link.name}
                        <ChevronDown className="-rotate-90 h-4 w-4 opacity-0 group-hover:opacity-100 smooth-transition" />
                      </Link>
                    ))}
                    <Link href="/cart" className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group">
                      <div className="flex items-center gap-2">
                        <span>My Cart</span>
                        {cartCount > 0 && (
                          <span className="bg-gold text-black text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                            {cartCount}
                          </span>
                        )}
                      </div>
                      <ShoppingBag className="h-5 w-5" />
                    </Link>
                    <Link href="/wishlist" className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group">
                      <span>My Wishlist</span>
                      <Heart className="h-5 w-5" />
                    </Link>
                    {user ? (
                      <>
                        <DropdownMenuSeparator className="bg-border/50 md:hidden" />
                        <Link href="/profile" className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group">
                          <span>My Profile</span>
                          <UserCircle className="h-5 w-5" />
                        </Link>
                        <Link href="/profile/orders" className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group">
                          <span>Order History</span>
                          <Package className="h-5 w-5" />
                        </Link>
                        {isAdmin && (
                          <Link href="/admin" className="text-lg font-serif text-gold smooth-transition flex items-center justify-between group">
                            Admin Control
                            <Shield className="h-5 w-5" />
                          </Link>
                        )}
                        <button 
                          onClick={handleLogout}
                          className="text-lg font-serif text-red-400 hover:text-red-300 smooth-transition flex items-center justify-between group text-left"
                        >
                          <span>Sign Out</span>
                          <LogOut className="h-5 w-5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <DropdownMenuSeparator className="bg-border/50 md:hidden" />
                        <button 
                          onClick={() => {
                            setShowLoginModal(true);
                            // Close sheet by finding the trigger and clicking it or using state if available
                            // For simplicity, we just trigger the modal and the user will interact with it
                          }}
                          className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group text-left"
                        >
                          <span>Login</span>
                          <User className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => {
                            setShowSignupModal(true);
                          }}
                          className="text-lg font-serif text-foreground/80 hover:text-gold smooth-transition flex items-center justify-between group text-left"
                        >
                          <span>Create Account</span>
                          <UserPlus className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Logo */}
          <Link href="/" className="flex flex-col items-center group">
            <span className="text-2xl md:text-3xl font-display font-bold text-gradient-gold tracking-[0.15em] smooth-transition group-hover:scale-[1.02]">
              TWINKLE STAR
            </span>
            <span className="text-[10px] md:text-xs tracking-[0.4em] text-muted-foreground group-hover:text-gold smooth-transition uppercase">
              Gold & Diamonds
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[11px] uppercase tracking-[0.25em] font-bold text-muted-foreground hover:text-gold smooth-transition relative group"
              >
                {link.name}
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-gold smooth-transition group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-6">
            <Link href="/cart" className="md:hidden">
              <Button variant="ghost" size="icon" className="hover:text-gold hover:bg-transparent smooth-transition relative" data-testid="button-cart-mobile">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-gold rounded-full flex items-center justify-center text-black text-[9px] font-black shadow-sm" data-testid="text-cart-count-mobile">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Button>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="hover:text-gold hover:bg-transparent smooth-transition" data-testid="button-profile">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card/95 backdrop-blur-xl border-border/50 premium-shadow">
                  {user ? (
                    <>
                      <div className="px-3 py-3">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Signed in as</p>
                        <p className="text-sm font-serif font-bold text-foreground truncate">{user.username}</p>
                      </div>
                      <DropdownMenuSeparator className="bg-border/50" />
                      <DropdownMenuItem asChild className="cursor-pointer focus:bg-gold/10 focus:text-gold py-2.5">
                        <Link href="/profile" className="flex items-center gap-3 w-full">
                          <UserCircle className="h-4 w-4" />
                          <span className="font-medium">My Profile</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer focus:bg-gold/10 focus:text-gold py-2.5">
                        <Link href="/profile/orders" className="flex items-center gap-3 w-full">
                          <Package className="h-4 w-4" />
                          <span className="font-medium">Order History</span>
                        </Link>
                      </DropdownMenuItem>
                      {isAdmin && (
                        <>
                          <DropdownMenuSeparator className="bg-border/50" />
                          <DropdownMenuItem asChild className="cursor-pointer focus:bg-gold/10 focus:text-gold py-2.5">
                            <Link href="/admin" className="flex items-center gap-3 w-full text-gold font-bold">
                              <Shield className="h-4 w-4" />
                              <span>Admin Dashboard</span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator className="bg-border/50" />
                      <DropdownMenuItem onClick={handleLogout} className="cursor-pointer focus:bg-red-500/10 focus:text-red-400 py-2.5 text-red-400">
                        <LogOut className="h-4 w-4" />
                        <span className="font-medium">Sign Out</span>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => setShowLoginModal(true)} className="cursor-pointer focus:bg-gold/10 focus:text-gold py-3">
                        <User className="h-4 w-4 mr-3" />
                        <span className="font-bold uppercase tracking-widest text-[10px]">Login</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setShowSignupModal(true)} className="cursor-pointer focus:bg-gold/10 focus:text-gold py-3">
                        <UserPlus className="h-4 w-4 mr-3" />
                        <span className="font-bold uppercase tracking-widest text-[10px]">Create Account</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" className="hover:text-gold hover:bg-transparent smooth-transition relative" data-testid="button-wishlist">
                  <Heart className="h-5 w-5" />
                  {wishlist.length > 0 && (
                    <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-red-500 rounded-full animate-pulse" />
                  )}
                </Button>
              </Link>

              <Link href="/cart">
                <Button variant="ghost" size="icon" className="hover:text-gold hover:bg-transparent smooth-transition relative" data-testid="button-cart">
                  <ShoppingBag className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-gold rounded-full flex items-center justify-center text-black text-[9px] font-black shadow-sm" data-testid="text-cart-count">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <Dialog open={showLoginModal} onOpenChange={(open) => {
        setShowLoginModal(open);
        if (!open) {
          setLoginEmail("");
          setLoginPassword("");
          setLoginError("");
        }
      }}>
        <DialogContent className="sm:max-w-[425px] bg-card border-gold/20" data-testid="dialog-login">
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl text-gold">Welcome Back</DialogTitle>
            <DialogDescription className="text-center">
              Please login to access your account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogin} className="space-y-4 py-4">
            {loginError && (
              <div className="text-sm text-red-400 text-center bg-red-500/10 py-2 rounded-md">
                {loginError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input 
                id="login-email" 
                type="email"
                placeholder="Enter your email" 
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                data-testid="input-login-email" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input 
                id="login-password" 
                type="password" 
                placeholder="Enter your password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                data-testid="input-login-password" 
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-gold text-black hover:bg-gold/90" 
              disabled={loginLoading}
              data-testid="button-login-submit"
            >
              {loginLoading ? "Logging in..." : "Login"}
            </Button>
            <div className="text-center text-sm">
              <span className="text-muted-foreground">New here? </span>
              <button 
                type="button"
                className="text-gold hover:underline" 
                onClick={switchToSignup}
                data-testid="button-switch-signup"
              >
                Create Account
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Signup Modal */}
      <Dialog open={showSignupModal} onOpenChange={(open) => {
        setShowSignupModal(open);
        if (!open) {
          setSignupUsername("");
          setSignupEmail("");
          setSignupPassword("");
          setSignupConfirmPassword("");
          setSignupError("");
        }
      }}>
        <DialogContent className="sm:max-w-[425px] bg-card border-gold/20" data-testid="dialog-signup">
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl text-gold">Create Account</DialogTitle>
            <DialogDescription className="text-center">
              Join Twinkle Star to start shopping.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSignup} className="space-y-4 py-4">
            {signupError && (
              <div className="text-sm text-red-400 text-center bg-red-500/10 py-2 rounded-md">
                {signupError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="signup-username">Username</Label>
              <Input 
                id="signup-username" 
                placeholder="Choose a username" 
                value={signupUsername}
                onChange={(e) => setSignupUsername(e.target.value)}
                data-testid="input-signup-username" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input 
                id="signup-email" 
                type="email"
                placeholder="Enter your email" 
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                data-testid="input-signup-email" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <Input 
                id="signup-password" 
                type="password" 
                placeholder="At least 6 characters" 
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                data-testid="input-signup-password" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-confirm">Confirm Password</Label>
              <Input 
                id="signup-confirm" 
                type="password" 
                placeholder="Confirm your password" 
                value={signupConfirmPassword}
                onChange={(e) => setSignupConfirmPassword(e.target.value)}
                data-testid="input-signup-confirm" 
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-gold text-black hover:bg-gold/90" 
              disabled={signupLoading}
              data-testid="button-signup-submit"
            >
              {signupLoading ? "Creating account..." : "Create Account"}
            </Button>
            <div className="text-center text-sm">
              <span className="text-muted-foreground">Already have an account? </span>
              <button 
                type="button"
                className="text-gold hover:underline" 
                onClick={switchToLogin}
                data-testid="button-switch-login"
              >
                Login
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
