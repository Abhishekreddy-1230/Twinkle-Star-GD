import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout/Layout";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Order = {
  id: string;
  userId: string;
  products: Array<{ productId: string; productName: string; price: number; quantity: number }>;
  shippingAddress: any;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

type OrderWithUser = {
  order: Order;
  user: { id: string; username: string; email: string };
};

export default function AdminOrders() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Check admin auth
  const { data: adminSession, isLoading: sessionLoading } = useQuery({
    queryKey: ["/api/admin/session"],
    queryFn: async () => {
      const res = await fetch("/api/admin/session");
      return res.json();
    },
  });

  // Fetch all orders
  const { data: ordersData, isLoading, refetch } = useQuery({
    queryKey: ["/api/admin/orders"],
    enabled: adminSession?.authenticated === true,
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
  });

  const orders = Array.isArray(ordersData) ? ordersData : [];

  // Fetch selected order details
  const { data: orderDetails } = useQuery({
    queryKey: ["/api/admin/orders", selectedOrderId],
    enabled: !!selectedOrderId && adminSession?.authenticated === true,
    queryFn: async () => {
      const res = await fetch(`/api/admin/orders/${selectedOrderId}`);
      return res.json();
    },
  });

  // Confirm order mutation
  const confirmMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await apiRequest("PUT", `/api/admin/orders/${orderId}/confirm`, {});
    },
    onSuccess: () => {
      toast({
        title: "Order Confirmed",
        description: "Order has been confirmed and user will be notified.",
      });
      setSelectedOrderId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      refetch();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to confirm order",
        variant: "destructive",
      });
    },
  });

  // Reject order mutation
  const rejectMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await apiRequest("PUT", `/api/admin/orders/${orderId}/reject`, {});
    },
    onSuccess: () => {
      toast({
        title: "Order Rejected",
        description: "Order has been rejected.",
      });
      setSelectedOrderId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      refetch();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject order",
        variant: "destructive",
      });
    },
  });

  if (sessionLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">Admin Orders</h1>
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!adminSession?.authenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">Admin Orders</h1>
          <Card className="p-8 text-center border-white/5">
            <h2 className="text-xl font-serif mb-4">Admin access required</h2>
            <Button
              className="bg-gold text-black hover:bg-gold-light"
              onClick={() => navigate("/admin")}
              data-testid="button-admin-login"
            >
              Go to Admin Login
            </Button>
          </Card>
        </div>
      </Layout>
    );
  }

  const getStatusBadge = (status: string) => {
    if (status === "Pending Admin Approval")
      return <Badge variant="outline" className="bg-yellow-900/30 text-yellow-200">Pending Approval</Badge>;
    if (status === "Confirmed")
      return <Badge variant="default" className="bg-green-900/30 text-green-200">Confirmed</Badge>;
    if (status === "Completed")
      return <Badge className="bg-blue-900/30 text-blue-200">Completed</Badge>;
    if (status === "Rejected")
      return <Badge variant="destructive" className="bg-red-900/30 text-red-200">Rejected</Badge>;
    return <Badge>{status}</Badge>;
  };

  const getPaymentBadge = (status: string) => {
    if (status === "Paid (Razorpay)" || status === "Paid")
      return <Badge className="bg-green-900/30 text-green-200">Paid</Badge>;
    if (status === "Pending" || status === "Processing")
      return <Badge variant="outline" className="text-yellow-300">Pending</Badge>;
    return <Badge>{status}</Badge>;
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-admin-orders-title">
          Order Management
        </h1>

        {isLoading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-8 text-center border-white/5">
            <p className="text-muted-foreground">No orders yet</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order: Order) => (
              <Card
                key={order.id}
                className="p-6 border-white/10 hover-elevate cursor-pointer transition-all"
                data-testid={`card-order-${order.id}`}
              >
                <div className="flex flex-col md:grid md:grid-cols-6 gap-4 items-start md:items-center">
                  <div className="w-full md:w-auto">
                    <p className="text-xs text-muted-foreground md:hidden uppercase tracking-wider mb-1">Order ID</p>
                    <p className="font-mono text-sm" data-testid={`text-order-id-${order.id}`}>
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <div className="w-full md:w-auto">
                    <p className="text-xs text-muted-foreground md:hidden uppercase tracking-wider mb-1">Amount</p>
                    <p className="font-semibold text-gold" data-testid={`text-amount-${order.id}`}>
                      ₹{order.total.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-full md:w-auto">
                    <p className="text-xs text-muted-foreground md:hidden uppercase tracking-wider mb-1">Status</p>
                    {getStatusBadge(order.orderStatus)}
                  </div>
                  <div className="w-full md:w-auto">
                    <p className="text-xs text-muted-foreground md:hidden uppercase tracking-wider mb-1">Payment</p>
                    {getPaymentBadge(order.paymentStatus)}
                  </div>
                  <div className="w-full md:w-auto">
                    <p className="text-xs text-muted-foreground md:hidden uppercase tracking-wider mb-1">Date</p>
                    <p className="text-sm">
                      {format(new Date(order.createdAt), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <div className="w-full md:w-auto flex justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full md:w-auto border-white/10 hover:bg-white/5"
                      onClick={() => setSelectedOrderId(order.id)}
                      data-testid={`button-view-${order.id}`}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        <Dialog open={!!selectedOrderId} onOpenChange={(open) => !open && setSelectedOrderId(null)}>
          <DialogContent className="max-w-2xl bg-black border-white/10">
            <DialogHeader>
              <DialogTitle className="font-display">Order Details</DialogTitle>
            </DialogHeader>
            {orderDetails && (
              <div className="space-y-6">
                {/* User Info */}
                <div>
                  <h3 className="font-serif font-semibold mb-3">Customer Information</h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="text-muted-foreground">Name:</span> {orderDetails.user?.username}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Email:</span> {orderDetails.user?.email}
                    </p>
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h3 className="font-serif font-semibold mb-3">Shipping Address</h3>
                  <div className="space-y-1 text-sm">
                    <p>{orderDetails.order.shippingAddress?.fullName}</p>
                    <p>{orderDetails.order.shippingAddress?.addressLine}</p>
                    <p>
                      {orderDetails.order.shippingAddress?.city}, {orderDetails.order.shippingAddress?.state}{" "}
                      {orderDetails.order.shippingAddress?.pincode}
                    </p>
                    <p>{orderDetails.order.shippingAddress?.country}</p>
                    <p>Phone: {orderDetails.order.shippingAddress?.phoneNumber}</p>
                  </div>
                </div>

                {/* Products */}
                <div>
                  <h3 className="font-serif font-semibold mb-3">Products</h3>
                  <div className="space-y-2">
                    {orderDetails.order.products.map((product: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-sm border-b border-white/5 pb-2">
                        <div className="flex gap-4">
                          {product.productImage && (
                            <img src={product.productImage} alt={product.productName} className="w-10 h-10 object-cover rounded" />
                          )}
                          <div>
                            <p className="font-medium">{product.productName}</p>
                            <div className="flex gap-2 text-[10px] text-muted-foreground">
                              <span>Qty: {product.quantity}</span>
                              {product.selectedWeight && <span>• Weight: {product.selectedWeight}</span>}
                              {product.sku && <span>• SKU: {product.sku}</span>}
                            </div>
                          </div>
                        </div>
                        <p className="font-bold">₹{(product.price * product.quantity).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t border-white/10 pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>₹{orderDetails.order.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax (3%)</span>
                      <span>₹{orderDetails.order.tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-gold">₹{orderDetails.order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Order Status: {getStatusBadge(orderDetails.order.orderStatus)}</p>
                    <p className="text-sm text-muted-foreground mb-4">Payment Status: {getPaymentBadge(orderDetails.order.paymentStatus)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Payment Details</p>
                    <p className="text-sm font-medium">
                      {orderDetails.order.paymentMethod}
                      {orderDetails.order.paymentDetails?.cardType && ` - ${orderDetails.order.paymentDetails.cardType}`}
                      {orderDetails.order.paymentDetails?.bankName && ` - ${orderDetails.order.paymentDetails.bankName}`}
                      {orderDetails.order.paymentDetails?.vpa && ` - ${orderDetails.order.paymentDetails.vpa}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {orderDetails.order.orderStatus === "Pending Admin Approval" && (
                  <div className="flex gap-3 pt-4">
                    <Button
                      className="flex-1 bg-gold text-black hover:bg-gold-light"
                      onClick={() => confirmMutation.mutate(selectedOrderId!)}
                      disabled={confirmMutation.isPending}
                      data-testid="button-confirm-order"
                    >
                      {confirmMutation.isPending ? "Confirming..." : "Confirm Order"}
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => rejectMutation.mutate(selectedOrderId!)}
                      disabled={rejectMutation.isPending}
                      data-testid="button-reject-order"
                    >
                      {rejectMutation.isPending ? "Rejecting..." : "Reject"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
