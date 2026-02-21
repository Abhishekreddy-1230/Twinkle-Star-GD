import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Phone, MessageSquare } from "lucide-react";
import { format } from "date-fns";

interface OrderProduct {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
}

interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface Order {
  id: string;
  userId: string;
  products: OrderProduct[];
  shippingAddress?: ShippingAddress;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export default function Orders() {
  const [, navigate] = useLocation();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Check authentication
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ["/api/auth/session"],
    queryFn: async () => {
      const res = await fetch("/api/auth/session");
      return res.json();
    },
  });

  // Fetch orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    enabled: session?.authenticated,
  });

  if (sessionLoading || ordersLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">My Orders</h1>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!session?.authenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">My Orders</h1>
          <Card className="p-8 text-center border-white/5">
            <h2 className="text-xl font-serif mb-4">Please log in to view your orders</h2>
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

  const selectedOrder = selectedOrderId ? orders.find((o: Order) => o.id === selectedOrderId) : null;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-orders-title">
          My Orders
        </h1>

        {orders.length === 0 ? (
          <Card className="p-8 text-center border-white/5">
            <h2 className="text-xl font-serif mb-4">No orders yet</h2>
            <p className="text-muted-foreground mb-6">
              Start shopping to create your first order
            </p>
            <Button
              className="bg-gold text-black hover:bg-gold-light"
              onClick={() => navigate("/products")}
              data-testid="button-start-shopping"
            >
              Start Shopping
            </Button>
          </Card>
        ) : selectedOrder ? (
          // Order Details View
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              onClick={() => setSelectedOrderId(null)}
              className="mb-6"
              data-testid="button-back-to-orders"
            >
              ← Back to Orders
            </Button>

            <Card className="p-6 border-white/5 mb-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="font-serif font-bold text-xl mb-2" data-testid="text-order-id">
                    Order #{selectedOrder.id.slice(0, 8).toUpperCase()}
                  </h2>
                  <p className="text-muted-foreground" data-testid="text-order-date">
                    {format(new Date(selectedOrder.createdAt), "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
                <div className="text-right space-y-2">
                    <Badge
                      variant="outline"
                      className={`block ${
                        selectedOrder.paymentStatus === "Paid (Razorpay)" || selectedOrder.paymentStatus === "Paid"
                          ? "bg-green-900/30 text-green-200"
                          : selectedOrder.paymentStatus === "Pending"
                          ? "bg-yellow-900/30 text-yellow-200"
                          : "bg-gray-900/30 text-gray-200"
                      }`}
                      data-testid={`badge-payment-${selectedOrder.paymentStatus}`}
                    >
                      {selectedOrder.paymentStatus}
                    </Badge>
                  <Badge
                    variant="outline"
                    className={`block ${
                      selectedOrder.orderStatus === "Confirmed"
                        ? "bg-green-900/30 text-green-200"
                        : selectedOrder.orderStatus === "Pending Admin Approval"
                        ? "bg-yellow-900/30 text-yellow-200"
                        : selectedOrder.orderStatus === "Rejected"
                        ? "bg-red-900/30 text-red-200"
                        : "bg-blue-900/30 text-blue-200"
                    }`}
                    data-testid={`badge-status-${selectedOrder.orderStatus}`}
                  >
                    {selectedOrder.orderStatus}
                  </Badge>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-serif font-bold text-lg mb-4">Products</h3>
                  <div className="space-y-3">
                    {selectedOrder.products.map((product: OrderProduct, idx: number) => (
                      <div
                        key={idx}
                        className="flex gap-4 pb-3 border-b border-white/5 last:border-0"
                        data-testid={`order-product-${idx}`}
                      >
                        <div className="w-16 h-16 bg-secondary/20 rounded-sm overflow-hidden shrink-0">
                          <img
                            src={product.productImage}
                            alt={product.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium" data-testid={`text-product-name-${idx}`}>
                            {product.productName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Qty: <span data-testid={`text-product-qty-${idx}`}>{product.quantity}</span>
                          </p>
                        </div>
                        <p className="font-bold text-gold text-right" data-testid={`text-product-price-${idx}`}>
                          ₹{(product.price * product.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-secondary/10 p-4 rounded-lg border border-white/5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span data-testid="text-detail-subtotal">
                        ₹{selectedOrder.subtotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tax (GST)</span>
                      <span data-testid="text-detail-tax">
                        ₹{selectedOrder.tax.toLocaleString()}
                      </span>
                    </div>
                    <div className="border-t border-white/10 pt-2 flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-gold" data-testid="text-detail-total">
                        ₹{selectedOrder.total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <p className="text-muted-foreground mb-1">Payment Method</p>
                    <p className="font-medium" data-testid="text-detail-payment-method">
                      {selectedOrder.paymentMethod}
                      {(selectedOrder as any).paymentDetails?.cardType && ` (${(selectedOrder as any).paymentDetails.cardType})`}
                      {(selectedOrder as any).paymentDetails?.bankName && ` (${(selectedOrder as any).paymentDetails.bankName})`}
                      {(selectedOrder as any).paymentDetails?.wallet && ` (${(selectedOrder as any).paymentDetails.wallet})`}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Payment Status</p>
                    <p className="font-medium text-green-400" data-testid="text-detail-payment-status">
                      {selectedOrder.paymentStatus}
                    </p>
                  </div>
                </div>

                {selectedOrder.shippingAddress && (
                  <div className="border-t border-white/10 pt-4">
                    <h3 className="font-serif font-bold text-lg mb-4">Shipping Address</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Full Name</p>
                        <p className="font-medium" data-testid="text-detail-shipping-name">
                          {selectedOrder.shippingAddress.fullName}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Phone</p>
                        <p className="font-medium" data-testid="text-detail-shipping-phone">
                          {selectedOrder.shippingAddress.phoneNumber}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-muted-foreground mb-1">Email</p>
                        <p className="font-medium" data-testid="text-detail-shipping-email">
                          {selectedOrder.shippingAddress.email}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-muted-foreground mb-1">Address</p>
                        <p className="font-medium" data-testid="text-detail-shipping-address">
                          {selectedOrder.shippingAddress.addressLine}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">City</p>
                        <p className="font-medium" data-testid="text-detail-shipping-city">
                          {selectedOrder.shippingAddress.city}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">State</p>
                        <p className="font-medium" data-testid="text-detail-shipping-state">
                          {selectedOrder.shippingAddress.state}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Pincode</p>
                        <p className="font-medium" data-testid="text-detail-shipping-pincode">
                          {selectedOrder.shippingAddress.pincode}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Country</p>
                        <p className="font-medium" data-testid="text-detail-shipping-country">
                          {selectedOrder.shippingAddress.country}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {selectedOrder.orderStatus === "Pending Admin Approval" && (
                <Card className="p-6 border-yellow-900/50 bg-yellow-900/10 mt-6">
                  <h3 className="font-serif font-bold text-lg mb-4 text-yellow-200">Order Under Review</h3>
                  <p className="text-muted-foreground mb-6">
                    Your order is currently being verified by our team. For further details or assistance, please get in touch with us:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a
                      href="tel:+918885492229"
                      className="flex items-center gap-3 p-4 rounded-lg bg-secondary/20 hover-elevate border border-white/5"
                      data-testid="link-contact-phone"
                    >
                      <Phone className="h-5 w-5 text-gold shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Call for Support</p>
                        <p className="font-semibold">+91 88854 92229</p>
                      </div>
                    </a>
                    
                    <button
                      className="flex items-center gap-3 p-4 rounded-lg bg-secondary/20 hover-elevate border border-white/5 text-left"
                      data-testid="button-chat-help"
                    >
                      <MessageSquare className="h-5 w-5 text-gold shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Need Help?</p>
                        <p className="font-semibold">Chat with us</p>
                      </div>
                    </button>
                  </div>
                </Card>
              )}

              {selectedOrder.orderStatus === "Confirmed" && (
                <Card className="p-6 border-green-900/50 bg-green-900/10 mt-6">
                  <h3 className="font-serif font-bold text-lg mb-2 text-green-200">Order Confirmed!</h3>
                  <p className="text-muted-foreground">
                    Your order has been approved and is being prepared for shipment. You will receive tracking information soon.
                  </p>
                </Card>
              )}

              {selectedOrder.orderStatus === "Rejected" && (
                <Card className="p-6 border-red-900/50 bg-red-900/10 mt-6">
                  <h3 className="font-serif font-bold text-lg mb-4 text-red-200">Order Rejected</h3>
                  <p className="text-muted-foreground mb-6">
                    Unfortunately, your order could not be processed. Please contact us for more information:
                  </p>
                  
                  <a
                    href="tel:+918885492229"
                    className="flex items-center gap-3 p-4 rounded-lg bg-secondary/20 hover-elevate border border-white/5"
                    data-testid="link-contact-phone-rejected"
                  >
                    <Phone className="h-5 w-5 text-gold shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Call for Support</p>
                      <p className="font-semibold">+91 88854 92229</p>
                    </div>
                  </a>
                </Card>
              )}
            </Card>
          </div>
        ) : (
          // Orders List View
          <div className="space-y-4">
            {orders.map((order: Order) => (
              <Card
                key={order.id}
                className="p-4 border-white/5 hover-elevate cursor-pointer"
                onClick={() => setSelectedOrderId(order.id)}
                data-testid={`order-card-${order.id}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-serif font-bold mb-2" data-testid={`text-order-header-${order.id}`}>
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3" data-testid={`text-order-date-${order.id}`}>
                      {format(new Date(order.createdAt), "MMM d, yyyy")}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {order.products.slice(0, 3).map((product, idx) => (
                        <div
                          key={idx}
                          className="w-12 h-12 bg-secondary/20 rounded-sm overflow-hidden"
                          data-testid={`img-product-thumb-${order.id}-${idx}`}
                        >
                          <img
                            src={product.productImage}
                            alt={product.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                      {order.products.length > 3 && (
                        <div className="w-12 h-12 bg-secondary/20 rounded-sm flex items-center justify-center text-xs font-bold">
                          +{order.products.length - 3}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold text-gold text-lg mb-3" data-testid={`text-order-total-${order.id}`}>
                      ₹{order.total.toLocaleString()}
                    </p>
                    <div className="space-y-1 mb-3">
                      <Badge
                        variant="outline"
                        className={`block text-xs ${
                          order.paymentStatus === "Paid (Razorpay)" || order.paymentStatus === "Paid"
                            ? "bg-green-900/30 text-green-200"
                            : order.paymentStatus === "Pending"
                            ? "bg-yellow-900/30 text-yellow-200"
                            : "bg-gray-900/30 text-gray-200"
                        }`}
                        data-testid={`badge-order-payment-${order.id}`}
                      >
                        {order.paymentStatus}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`block text-xs ${
                          order.orderStatus === "Confirmed"
                            ? "bg-green-900/30 text-green-200"
                            : order.orderStatus === "Pending Admin Approval"
                            ? "bg-yellow-900/30 text-yellow-200"
                            : order.orderStatus === "Rejected"
                            ? "bg-red-900/30 text-red-200"
                            : "bg-blue-900/30 text-blue-200"
                        }`}
                        data-testid={`badge-order-status-${order.id}`}
                      >
                        {order.orderStatus}
                      </Badge>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground mx-auto" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
