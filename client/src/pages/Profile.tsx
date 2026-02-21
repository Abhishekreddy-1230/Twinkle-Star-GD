import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ShoppingBag, Clock, CheckCircle, Eye, LogOut, Phone, MapPin } from "lucide-react";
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

interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export default function Profile() {
  const [, navigate] = useLocation();

  // Check authentication
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ["/api/auth/session"],
    queryFn: async () => {
      const res = await fetch("/api/auth/session");
      return res.json();
    },
  });

  // Fetch user profile
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/profile"],
    queryFn: async () => {
      const res = await fetch("/api/auth/profile");
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: session?.authenticated,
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

  // Handle logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (sessionLoading || userLoading || ordersLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">My Profile</h1>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!session?.authenticated || !user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-display font-bold mb-8">My Profile</h1>
          <Card className="p-8 text-center border-white/5">
            <h2 className="text-xl font-serif mb-4">Please log in to view your profile</h2>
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

  // Calculate stats
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o: Order) => o.orderStatus === "Pending Admin Approval").length;
  const confirmedOrders = orders.filter((o: Order) => o.orderStatus === "Confirmed").length;
  const totalSpent = orders.reduce((sum: number, o: Order) => sum + o.total, 0);
  const lastOrder = orders.length > 0 ? orders[0] : null;
  const lastOrderDate = lastOrder ? format(new Date(lastOrder.createdAt), "MMM d, yyyy") : "No orders yet";

  // Get recent orders (last 2-3)
  const recentOrders = orders.slice(0, 3);

  // Get the last shipping address from the most recent order
  const lastShippingAddress = lastOrder?.shippingAddress || null;

  // User initials for avatar
  const userInitials = user.username
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-profile-title">
          My Profile
        </h1>

        {/* User Overview Section */}
        <Card className="p-6 md:p-8 border-white/5 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div className="flex items-center gap-4 md:gap-6">
              <Avatar className="h-16 w-16 md:h-20 md:w-20 border-2 border-gold/30">
                <AvatarFallback className="bg-secondary text-gold font-bold text-lg">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl md:text-2xl font-serif font-bold mb-1" data-testid="text-profile-username">
                  {user.username}
                </h2>
                <p className="text-sm md:text-base text-muted-foreground mb-3" data-testid="text-profile-email">
                  {user.email}
                </p>
                <Badge className="bg-green-900/30 text-green-200" data-testid="badge-profile-status">
                  Active Account
                </Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground self-start md:self-center"
              data-testid="button-logout"
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </Button>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground" data-testid="text-member-since">
            Member since {format(new Date(user.createdAt), "MMMM yyyy")}
          </p>
        </Card>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-8">
          {/* Total Orders */}
          <Card
            className="p-4 md:p-6 border-white/5 hover-elevate text-center animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: "100ms" }}
            data-testid="card-stat-total-orders"
          >
            <ShoppingBag className="h-6 w-6 md:h-8 md:w-8 text-gold mx-auto mb-2 md:mb-3" />
            <p className="text-muted-foreground text-[10px] md:text-sm mb-1 md:mb-2 uppercase tracking-wider">Orders</p>
            <p className="text-2xl md:text-3xl font-bold" data-testid="text-stat-total-orders">
              {totalOrders}
            </p>
          </Card>

          {/* Pending Orders */}
          <Card
            className="p-4 md:p-6 border-white/5 hover-elevate text-center animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: "200ms" }}
            data-testid="card-stat-pending-orders"
          >
            <Clock className="h-6 w-6 md:h-8 md:w-8 text-yellow-500 mx-auto mb-2 md:mb-3" />
            <p className="text-muted-foreground text-[10px] md:text-sm mb-1 md:mb-2 uppercase tracking-wider">Pending</p>
            <p className="text-2xl md:text-3xl font-bold" data-testid="text-stat-pending-orders">
              {pendingOrders}
            </p>
          </Card>

          {/* Confirmed Orders */}
          <Card
            className="p-4 md:p-6 border-white/5 hover-elevate text-center animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: "300ms" }}
            data-testid="card-stat-confirmed-orders"
          >
            <CheckCircle className="h-6 w-6 md:h-8 md:w-8 text-green-500 mx-auto mb-2 md:mb-3" />
            <p className="text-muted-foreground text-[10px] md:text-sm mb-1 md:mb-2 uppercase tracking-wider">Confirmed</p>
            <p className="text-2xl md:text-3xl font-bold" data-testid="text-stat-confirmed-orders">
              {confirmedOrders}
            </p>
          </Card>

          {/* Total Spent */}
          <Card
            className="p-4 md:p-6 border-white/5 hover-elevate text-center animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: "400ms" }}
            data-testid="card-stat-total-spent"
          >
            <div className="text-gold text-xl md:text-2xl mb-2 md:mb-3 font-bold">₹</div>
            <p className="text-muted-foreground text-[10px] md:text-sm mb-1 md:mb-2 uppercase tracking-wider">Spent</p>
            <p className="text-xl md:text-2xl font-bold text-gold" data-testid="text-stat-total-spent">
              {totalSpent.toLocaleString()}
            </p>
          </Card>

          {/* Last Order Date */}
          <Card
            className="col-span-2 lg:col-span-1 p-4 md:p-6 border-white/5 hover-elevate text-center animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: "500ms" }}
            data-testid="card-stat-last-order"
          >
            <Eye className="h-6 w-6 md:h-8 md:w-8 text-blue-500 mx-auto mb-2 md:mb-3" />
            <p className="text-muted-foreground text-[10px] md:text-sm mb-1 md:mb-2 uppercase tracking-wider">Last Order</p>
            <p className="text-xs md:text-sm font-medium" data-testid="text-stat-last-order">
              {lastOrderDate}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            {/* Quick Actions Section */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "600ms" }}>
              <h3 className="text-lg md:text-xl font-serif font-bold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <Button
                  className="bg-secondary/20 hover:bg-secondary/30 text-foreground border border-white/5 h-auto py-3 md:py-4 justify-start px-4"
                  variant="ghost"
                  onClick={() => navigate("/profile/orders")}
                  data-testid="button-view-all-orders"
                >
                  <ShoppingBag className="h-4 w-4 md:h-5 md:w-5 mr-3 text-gold" />
                  <span className="text-sm md:text-base">View All Orders</span>
                </Button>

                <Button
                  className="bg-secondary/20 hover:bg-secondary/30 text-foreground border border-white/5 h-auto py-3 md:py-4 justify-start px-4"
                  variant="ghost"
                  onClick={() => navigate("/profile/orders")}
                  data-testid="button-track-orders"
                >
                  <Clock className="h-4 w-4 md:h-5 md:w-5 mr-3 text-gold" />
                  <span className="text-sm md:text-base">Track Orders</span>
                </Button>

                <Button
                  className="bg-secondary/20 hover:bg-secondary/30 text-foreground border border-white/5 h-auto py-3 md:py-4 justify-start px-4"
                  variant="ghost"
                  onClick={() => navigate("/products")}
                  data-testid="button-continue-shopping"
                >
                  <ShoppingBag className="h-4 w-4 md:h-5 md:w-5 mr-3 text-gold" />
                  <span className="text-sm md:text-base">Continue Shopping</span>
                </Button>

                <a
                  href="tel:+918885492229"
                  className="flex items-center gap-3 p-3 md:p-4 rounded-lg bg-secondary/20 hover:bg-secondary/30 border border-white/5 text-foreground cursor-pointer"
                  data-testid="link-contact-support"
                >
                  <Phone className="h-4 w-4 md:h-5 md:w-5 text-gold shrink-0" />
                  <span className="text-sm md:text-base">Contact Support</span>
                </a>
              </div>
            </div>

            {/* Recent Orders Preview */}
            {recentOrders.length > 0 && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "700ms" }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-serif font-bold">Recent Orders</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/profile/orders")}
                    data-testid="button-view-all-orders-cta"
                  >
                    View All →
                  </Button>
                </div>

                <div className="space-y-3">
                  {recentOrders.map((order: Order) => (
                    <Card
                      key={order.id}
                      className="p-4 border-white/5 hover-elevate cursor-pointer"
                      onClick={() => navigate("/profile/orders")}
                      data-testid={`card-recent-order-${order.id}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-serif font-bold mb-1" data-testid={`text-recent-order-id-${order.id}`}>
                            Order #{order.id.slice(0, 8).toUpperCase()}
                          </h4>
                          <p className="text-sm text-muted-foreground mb-2" data-testid={`text-recent-order-date-${order.id}`}>
                            {format(new Date(order.createdAt), "MMM d, yyyy")}
                          </p>
                          <div className="flex gap-2">
                            {order.products.slice(0, 2).map((product, idx) => (
                              <div
                                key={idx}
                                className="w-10 h-10 bg-secondary/20 rounded-sm overflow-hidden"
                                data-testid={`img-recent-product-${order.id}-${idx}`}
                              >
                                <img
                                  src={product.productImage}
                                  alt={product.productName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                            {order.products.length > 2 && (
                              <div className="w-10 h-10 bg-secondary/20 rounded-sm flex items-center justify-center text-xs font-bold">
                                +{order.products.length - 2}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-bold text-gold mb-2" data-testid={`text-recent-order-total-${order.id}`}>
                            ₹{order.total.toLocaleString()}
                          </p>
                          <Badge
                            variant="outline"
                            className={`block text-xs ${
                              order.orderStatus === "Confirmed"
                                ? "bg-green-900/30 text-green-200"
                                : order.orderStatus === "Pending Admin Approval"
                                ? "bg-yellow-900/30 text-yellow-200"
                                : "bg-red-900/30 text-red-200"
                            }`}
                            data-testid={`badge-recent-order-status-${order.id}`}
                          >
                            {order.orderStatus === "Pending Admin Approval" ? "Pending" : order.orderStatus}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {recentOrders.length === 0 && (
              <Card className="p-8 text-center border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "700ms" }}>
                <p className="text-muted-foreground mb-4">No orders yet</p>
                <Button
                  className="bg-gold text-black hover:bg-gold-light"
                  onClick={() => navigate("/products")}
                  data-testid="button-start-shopping"
                >
                  Start Shopping
                </Button>
              </Card>
            )}
          </div>

          {/* Sidebar - Saved Details */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "800ms" }}>
            <h3 className="text-xl font-serif font-bold mb-4">Saved Details</h3>

            {lastShippingAddress ? (
              <Card className="p-6 border-white/5 space-y-4" data-testid="card-saved-address">
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Full Name</p>
                  <p className="font-medium" data-testid="text-saved-name">
                    {lastShippingAddress.fullName}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-sm mb-1">Email</p>
                  <p className="font-medium text-sm" data-testid="text-saved-email">
                    {lastShippingAddress.email}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-sm mb-1">Phone</p>
                  <a
                    href={`tel:${lastShippingAddress.phoneNumber}`}
                    className="font-medium text-gold hover:text-gold-light"
                    data-testid="link-saved-phone"
                  >
                    {lastShippingAddress.phoneNumber}
                  </a>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <p className="text-muted-foreground text-sm">Default Shipping Address</p>
                  </div>
                  <p className="text-sm" data-testid="text-saved-address">
                    {lastShippingAddress.addressLine}
                  </p>
                  <p className="text-sm mt-2" data-testid="text-saved-city-state">
                    {lastShippingAddress.city}, {lastShippingAddress.state} {lastShippingAddress.pincode}
                  </p>
                  <p className="text-sm" data-testid="text-saved-country">
                    {lastShippingAddress.country}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-white/10"
                  onClick={() => navigate("/products")}
                  data-testid="button-edit-address"
                >
                  Update Address
                </Button>
              </Card>
            ) : (
              <Card className="p-6 border-white/5 text-center" data-testid="card-no-address">
                <p className="text-muted-foreground mb-4">No saved address yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-white/10"
                  onClick={() => navigate("/checkout")}
                  data-testid="button-add-address"
                >
                  Add Address
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
