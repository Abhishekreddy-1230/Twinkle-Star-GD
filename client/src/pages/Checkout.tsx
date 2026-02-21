import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/lib/CartContext";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Phone } from "lucide-react";
import upiQrImg from "@assets/upi-qr.png";

interface SessionUser {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
}

interface ShippingDetails {
  fullName: string;
  phoneNumber: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<"details" | "payment">("details");
  const [shippingDetails, setShippingDetails] = useState<ShippingDetails>({
    fullName: "",
    phoneNumber: "",
    email: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });
  const [errors, setErrors] = useState<Partial<ShippingDetails>>({});
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // No Razorpay required for manual flow
  /*
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);
  */

  const subtotal = cartTotal;
  const tax = subtotal * 0.03;
  const total = subtotal + tax;

  // Get current user session
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ["/api/auth/session"],
    queryFn: async () => {
      const res = await fetch("/api/auth/session");
      if (!res.ok) return { authenticated: false };
      return res.json();
    },
  });

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      try {
        const res = await apiRequest("POST", "/api/orders", orderData);
        const data = await res.json();
        return data;
      } catch (error) {
        console.error("Order creation error:", error);
        throw error;
      }
    },
    onSuccess: (order: any) => {
      clearCart();
      toast({
        title: "Order Placed Successfully!",
        description: `Order #${order.id.slice(0, 8)} has been created. We'll process it shortly.`,
      });
      setTimeout(() => {
        navigate("/profile/orders");
      }, 1500);
    },
    onError: (error: any) => {
      console.error("Mutation error:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to create order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateShippingDetails = (): boolean => {
    const newErrors: Partial<ShippingDetails> = {};
    
    // Full Name: Alphabets and spaces only
    if (!shippingDetails.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (!/^[A-Za-z\s]+$/.test(shippingDetails.fullName)) {
      newErrors.fullName = "Only alphabets and spaces allowed";
    }

    // Phone Number: Exactly 10 digits
    if (!shippingDetails.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(shippingDetails.phoneNumber)) {
      newErrors.phoneNumber = "Must be exactly 10 digits";
    }

    // Email: Standard email format
    if (!shippingDetails.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingDetails.email)) {
      newErrors.email = "Invalid email format";
    }

    // Pincode: Exactly 6 digits
    if (!shippingDetails.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    } else if (!/^[0-9]{6}$/.test(shippingDetails.pincode)) {
      newErrors.pincode = "Must be exactly 6 digits";
    }

    if (!shippingDetails.addressLine.trim()) newErrors.addressLine = "Address is required";
    if (!shippingDetails.city.trim()) newErrors.city = "City is required";
    if (!shippingDetails.state.trim()) newErrors.state = "State is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToPayment = () => {
    if (validateShippingDetails()) {
      setStep("payment");
    } else {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields correctly.",
        variant: "destructive",
      });
    }
  };

  const [selectedMethod, setSelectedMethod] = useState<string>("UPI");
  const [paymentDetailsState, setPaymentDetailsState] = useState({
    vpa: "",
    cardNumber: "",
    cardName: "",
    expiry: "",
    cvv: "",
    bankName: "",
  });

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast({ title: "Cart Empty", description: "Please add items to your cart before checkout.", variant: "destructive" });
      return;
    }

    if (selectedMethod === "UPI" && !paymentDetailsState.vpa) {
      toast({ title: "Error", description: "Please enter your UPI ID", variant: "destructive" });
      return;
    }
    if (selectedMethod === "CARD" && (!paymentDetailsState.cardNumber || !paymentDetailsState.expiry || !paymentDetailsState.cvv)) {
      toast({ title: "Error", description: "Please enter complete card details", variant: "destructive" });
      return;
    }
    if (selectedMethod === "NETBANKING" && !paymentDetailsState.bankName) {
      toast({ title: "Error", description: "Please select your bank", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    try {
      const orderData = {
        products: cartItems.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.image,
          price: item.product.price,
          quantity: item.quantity,
        })),
        shippingAddress: shippingDetails,
        subtotal: Math.round(subtotal),
        tax: Math.round(tax),
        total: Math.round(total),
        paymentMethod: selectedMethod,
        paymentStatus: "Processing",
        paymentDetails: {
          method: selectedMethod,
          vpa: paymentDetailsState.vpa,
          bankName: paymentDetailsState.bankName,
          cardType: paymentDetailsState.cardNumber.startsWith("4") ? "Visa" : "MasterCard",
        },
      };

      const res = await apiRequest("POST", "/api/orders", orderData);
      if (res.ok) {
        clearCart();
        toast({
          title: "Order Placed Successfully",
          description: "Your order has been placed and is pending payment verification.",
        });
        
        if (session?.authenticated) {
          navigate("/profile/orders");
        } else {
          navigate("/");
        }
      } else {
        throw new Error("Failed to place order");
      }
    } catch (error) {
      console.error("Order placement error:", error);
      toast({
        title: "Order Failed",
        description: "There was an error placing your order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (sessionLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  /*
  if (!session?.authenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>
          <Card className="p-8 text-center border-white/5">
            <h2 className="text-xl font-serif mb-4">Please log in to proceed with checkout</h2>
            <Button
              className="bg-gold text-black hover:bg-gold-light"
              onClick={() => navigate("/products")}
              data-testid="button-back-to-shop"
            >
              Back to Shop
            </Button>
          </Card>
        </div>
      </Layout>
    );
  }
  */

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-checkout-title">
          Checkout
        </h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-20 bg-card border border-dashed border-white/10 rounded-lg">
            <h2 className="text-xl font-serif mb-4">Your cart is empty</h2>
            <Button
              className="bg-gold text-black hover:bg-gold-light"
              onClick={() => navigate("/products")}
              data-testid="button-continue-shopping"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Order Summary & Forms */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 border-white/5">
                <h2 className="font-serif font-bold text-xl mb-6" data-testid="text-order-summary">
                  Order Summary
                </h2>

                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex gap-4 pb-4 border-b border-white/5 last:border-0"
                      data-testid={`checkout-item-${item.product.id}`}
                    >
                      <div className="w-20 h-20 bg-secondary/20 rounded-sm overflow-hidden shrink-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-serif font-medium" data-testid={`text-item-name-${item.product.id}`}>
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {item.product.purity} | {item.product.weight}
                        </p>
                        <p className="text-sm mt-2">
                          Qty: <span data-testid={`text-quantity-${item.product.id}`}>{item.quantity}</span>
                        </p>
                        <p className="font-bold text-gold mt-2" data-testid={`text-item-price-${item.product.id}`}>
                          ₹{(item.product.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {step === "details" ? (
                <>
                  {/* Shipping Details */}
                  <Card className="p-6 border-white/5">
                    <h2 className="font-serif font-bold text-xl mb-6" data-testid="text-shipping-details">
                      Shipping Details
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Full Name *</label>
                        <Input
                          value={shippingDetails.fullName}
                          onChange={(e) => {
                            setShippingDetails({ ...shippingDetails, fullName: e.target.value });
                            if (errors.fullName) setErrors({ ...errors, fullName: "" });
                          }}
                          placeholder="Enter your full name"
                          className={errors.fullName ? "border-red-500 focus-visible:ring-red-500" : ""}
                          data-testid="input-full-name"
                        />
                        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">Phone Number *</label>
                          <Input
                            value={shippingDetails.phoneNumber}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                              setShippingDetails({ ...shippingDetails, phoneNumber: val });
                              if (errors.phoneNumber) setErrors({ ...errors, phoneNumber: "" });
                            }}
                            type="tel"
                            inputMode="numeric"
                            placeholder="10-digit phone number"
                            className={errors.phoneNumber ? "border-red-500 focus-visible:ring-red-500" : ""}
                            data-testid="input-phone"
                          />
                          {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
                        </div>
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">Email *</label>
                          <Input
                            value={shippingDetails.email}
                            onChange={(e) => {
                              setShippingDetails({ ...shippingDetails, email: e.target.value });
                              if (errors.email) setErrors({ ...errors, email: "" });
                            }}
                            placeholder="your@email.com"
                            type="email"
                            className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                            data-testid="input-email"
                          />
                          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Address Line *</label>
                        <Input
                          value={shippingDetails.addressLine}
                          onChange={(e) => {
                            setShippingDetails({ ...shippingDetails, addressLine: e.target.value });
                            if (errors.addressLine) setErrors({ ...errors, addressLine: "" });
                          }}
                          placeholder="Street address"
                          className={errors.addressLine ? "border-red-500" : ""}
                          data-testid="input-address"
                        />
                        {errors.addressLine && <p className="text-red-500 text-xs mt-1">{errors.addressLine}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">City *</label>
                          <Input
                            value={shippingDetails.city}
                            onChange={(e) => {
                              setShippingDetails({ ...shippingDetails, city: e.target.value });
                              if (errors.city) setErrors({ ...errors, city: "" });
                            }}
                            placeholder="City name"
                            className={errors.city ? "border-red-500" : ""}
                            data-testid="input-city"
                          />
                          {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                        </div>
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">State *</label>
                          <Input
                            value={shippingDetails.state}
                            onChange={(e) => {
                              setShippingDetails({ ...shippingDetails, state: e.target.value });
                              if (errors.state) setErrors({ ...errors, state: "" });
                            }}
                            placeholder="State name"
                            className={errors.state ? "border-red-500" : ""}
                            data-testid="input-state"
                          />
                          {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">Pincode *</label>
                          <Input
                            value={shippingDetails.pincode}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                              setShippingDetails({ ...shippingDetails, pincode: val });
                              if (errors.pincode) setErrors({ ...errors, pincode: "" });
                            }}
                            type="tel"
                            inputMode="numeric"
                            placeholder="6-digit pincode"
                            className={errors.pincode ? "border-red-500 focus-visible:ring-red-500" : ""}
                            data-testid="input-pincode"
                          />
                          {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                        </div>
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">Country</label>
                          <Input
                            value={shippingDetails.country}
                            disabled
                            className="bg-secondary/20"
                            data-testid="input-country"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mt-6 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      You'll receive a verification call once your order is confirmed.
                    </p>
                  </Card>
                </>
              ) : (
                <>
                  {/* Manual Payment Information */}
                  <Card className="p-6 border-white/5">
                    <h2 className="font-serif font-bold text-xl mb-6" data-testid="text-payment-method">
                      Select Payment Method
                    </h2>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                          onClick={() => setSelectedMethod("UPI")}
                          className={`p-4 rounded-lg border transition-all ${selectedMethod === "UPI" ? "border-gold bg-gold/5" : "border-white/5 bg-secondary/20"}`}
                        >
                          <p className="font-serif font-medium">UPI</p>
                          <p className="text-xs text-muted-foreground mt-1">GPay, PhonePe, Paytm</p>
                        </button>
                        <button
                          onClick={() => setSelectedMethod("CARD")}
                          className={`p-4 rounded-lg border transition-all ${selectedMethod === "CARD" ? "border-gold bg-gold/5" : "border-white/5 bg-secondary/20"}`}
                        >
                          <p className="font-serif font-medium">Card</p>
                          <p className="text-xs text-muted-foreground mt-1">Credit/Debit Cards</p>
                        </button>
                        <button
                          onClick={() => setSelectedMethod("NETBANKING")}
                          className={`p-4 rounded-lg border transition-all ${selectedMethod === "NETBANKING" ? "border-gold bg-gold/5" : "border-white/5 bg-secondary/20"}`}
                        >
                          <p className="font-serif font-medium">Net Banking</p>
                          <p className="text-xs text-muted-foreground mt-1">All Indian Banks</p>
                        </button>
                      </div>

                      <div className="pt-4 space-y-4">
                        {selectedMethod === "UPI" && (
                          <div className="space-y-2">
                            <label className="text-sm text-muted-foreground block">UPI ID (VPA) *</label>
                            <Input 
                              placeholder="username@bank"
                              value={paymentDetailsState.vpa}
                              onChange={(e) => setPaymentDetailsState({...paymentDetailsState, vpa: e.target.value})}
                              data-testid="input-upi-id"
                            />
                          </div>
                        )}

                        {selectedMethod === "CARD" && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-sm text-muted-foreground block">Card Number *</label>
                              <Input 
                                placeholder="1234 5678 9012 3456"
                                value={paymentDetailsState.cardNumber}
                                onChange={(e) => setPaymentDetailsState({...paymentDetailsState, cardNumber: e.target.value})}
                                data-testid="input-card-number"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-sm text-muted-foreground block">Expiry Date *</label>
                                <Input 
                                  placeholder="MM/YY"
                                  value={paymentDetailsState.expiry}
                                  onChange={(e) => setPaymentDetailsState({...paymentDetailsState, expiry: e.target.value})}
                                  data-testid="input-card-expiry"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm text-muted-foreground block">CVV *</label>
                                <Input 
                                  placeholder="123"
                                  type="password"
                                  maxLength={3}
                                  value={paymentDetailsState.cvv}
                                  onChange={(e) => setPaymentDetailsState({...paymentDetailsState, cvv: e.target.value})}
                                  data-testid="input-card-cvv"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {selectedMethod === "NETBANKING" && (
                          <div className="space-y-2">
                            <label className="text-sm text-muted-foreground block">Select Bank *</label>
                            <select 
                              className="w-full bg-secondary/20 border border-white/5 rounded-md h-10 px-3 text-sm focus:ring-1 focus:ring-gold outline-none"
                              value={paymentDetailsState.bankName}
                              onChange={(e) => setPaymentDetailsState({...paymentDetailsState, bankName: e.target.value})}
                              data-testid="select-bank"
                            >
                              <option value="">Select a Bank</option>
                              <option value="SBI">State Bank of India</option>
                              <option value="HDFC">HDFC Bank</option>
                              <option value="ICICI">ICICI Bank</option>
                              <option value="AXIS">Axis Bank</option>
                              <option value="KOTAK">Kotak Mahindra Bank</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </>
              )}
            </div>

            {/* Price Summary & Action */}
            <div className="lg:col-span-1">
              <Card className="p-6 border-white/5 sticky top-24">
                <h2 className="font-serif font-bold text-xl mb-6">Price Breakdown</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span data-testid="text-checkout-subtotal">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST (3%)</span>
                    <span data-testid="text-checkout-tax">₹{tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-green-400">Free</span>
                  </div>
                </div>

                <Separator className="mb-4 bg-white/10" />

                <div className="flex justify-between font-bold text-xl mb-8">
                  <span>Total</span>
                  <span className="text-gold" data-testid="text-checkout-total">
                    ₹{total.toLocaleString()}
                  </span>
                </div>

                {!paymentConfirmed ? (
                  <>
                      {step === "details" ? (
                        <Button
                          className="w-full bg-gold text-black hover:bg-gold-light h-12 text-lg font-medium"
                          onClick={handleProceedToPayment}
                          data-testid="button-proceed-payment"
                        >
                          Proceed to Payment
                        </Button>
                      ) : (
                        <div className="space-y-4">
                          <Button
                            className="w-full bg-gold text-black hover:bg-gold-light h-12 text-lg font-medium"
                            onClick={handlePlaceOrder}
                            disabled={isProcessing}
                            data-testid="button-confirm-payment"
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              "Place Order"
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setStep("details")}
                            disabled={isProcessing}
                            data-testid="button-back-details"
                          >
                            Back
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                  <div className="text-center">
                    <p className="text-green-400 font-medium mb-2" data-testid="text-payment-success">
                      Payment Confirmed!
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Your order is being processed...
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
