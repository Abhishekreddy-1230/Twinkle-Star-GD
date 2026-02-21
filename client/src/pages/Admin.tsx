import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useShop, Product } from "@/lib/ShopContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Search, Lock, Star, MessageSquare, TrendingUp, Eye, EyeOff, ChevronLeft, ChevronRight, Quote, Award, GripVertical, Filter, Package } from "lucide-react";
import AdminOrders from "./AdminOrders";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReviewWithProduct {
  id: string;
  productId: string;
  name: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  productName: string;
  productImage: string;
}

interface GoldRate {
  id?: string;
  date: string;
  gold24kPer10g: number;
  gold22kPer10g: number;
  silverPer1kg: number;
  currency: string;
  source?: string;
  notes?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-")
    .trim();
}

export default function Admin() {
  const { products, addProduct, updateProduct, deleteProduct } = useShop();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState("products");
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/admin/session", { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        setIsAuthenticated(data.authenticated);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setIsAuthenticated(true);
        toast({ title: "Login Successful", description: "Welcome back, Admin!" });
      } else {
        toast({ variant: "destructive", title: "Login Failed", description: "Invalid email or password." });
      }
    } catch {
      toast({ variant: "destructive", title: "Login Failed", description: "Something went wrong." });
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-card border-white/10">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-full bg-gold/10 text-gold">
                  <Lock className="h-6 w-6" />
                </div>
              </div>
              <CardTitle className="text-2xl font-display">Admin Access</CardTitle>
              <CardDescription>Enter your credentials to manage the catalog</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="admin@twinklestar.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" placeholder="********" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full bg-gold text-black hover:bg-gold/90">Login</Button>
                <div className="text-center text-xs text-muted-foreground mt-4">
                  <p>Demo Credentials:</p>
                  <p>Email: admin@twinklestar.com</p>
                  <p>Password: TwinkleStar2024!</p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct(id);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsDialogOpen(true);
  };

  return (
    <Layout>
      <div className="bg-card border-b border-white/5 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your store</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-secondary/30 border border-white/10 flex-wrap h-auto p-1 gap-1">
            <TabsTrigger value="orders" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-orders">
              <Package className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Orders
            </TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-products">
              <Plus className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Products
            </TabsTrigger>
            <TabsTrigger value="comments" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-comments">
              <MessageSquare className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Comments
            </TabsTrigger>
            <TabsTrigger value="rates" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-rates">
              <TrendingUp className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Gold Rates
            </TabsTrigger>
            <TabsTrigger value="testimonials" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-testimonials">
              <Quote className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Testimonials
            </TabsTrigger>
            <TabsTrigger value="best-sellers" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-best-sellers">
              <Award className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Best Sellers
            </TabsTrigger>
            <TabsTrigger value="filters" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-filters">
              <Filter className="h-3 w-3 md:h-4 md:w-4 mr-2" /> Filters
            </TabsTrigger>
            <TabsTrigger value="faqs" className="data-[state=active]:bg-gold data-[state=active]:text-black flex-1 min-w-[100px] py-2 text-xs md:text-sm" data-testid="tab-faqs">
              <MessageSquare className="h-3 w-3 md:h-4 md:w-4 mr-2" /> FAQs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <AdminOrders />
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input className="pl-10 bg-secondary/20 border-white/10" placeholder="Search products..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} data-testid="input-search-products" />
              </div>
              <Button onClick={handleAddNew} className="bg-gold text-black hover:bg-gold/90" data-testid="button-add-product">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Button>
            </div>

            <div className="rounded-md border border-white/10 overflow-x-auto">
              <Table className="min-w-[800px] md:min-w-full">
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="w-[80px]">Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="hidden sm:table-cell">Stock Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => {
                    const productThumbnail = product.images && product.images.length > 0 
                      ? product.images[0] 
                      : "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800";
                    
                    return (
                      <TableRow key={product.id} className="border-white/10 hover:bg-white/5" data-testid={`row-product-${product.id}`}>
                        <TableCell>
                          <div className="h-10 w-10 md:h-12 md:w-12 rounded bg-secondary/20 overflow-hidden">
                            <img src={productThumbnail} alt={product.name} className="h-full w-full object-cover" />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-xs md:text-sm">{product.name}</TableCell>
                        <TableCell className="hidden md:table-cell text-xs md:text-sm">{product.category}</TableCell>
                        <TableCell className="text-xs md:text-sm">₹{product.price.toLocaleString()}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {product.isNew ? (
                            <Badge variant="secondary" className="bg-gold/10 text-gold border-gold/30 text-[10px] md:text-xs">New</Badge>
                          ) : (
                            <span className="text-muted-foreground text-[10px] md:text-xs">Standard</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1 md:gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(product)} data-testid={`button-edit-${product.id}`}>
                              <Pencil className="h-3 w-3 md:h-4 md:w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => handleDelete(product.id)} data-testid={`button-delete-${product.id}`}>
                              <Trash2 className="h-3 w-3 md:h-4 md:w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No products found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="comments">
            <CommentsTab />
          </TabsContent>

          <TabsContent value="rates">
            <RatesTab />
          </TabsContent>

          <TabsContent value="testimonials">
            <TestimonialsTab />
          </TabsContent>

          <TabsContent value="best-sellers">
            <BestSellersTab />
          </TabsContent>

          <TabsContent value="filters">
            <FiltersTab />
          </TabsContent>

          <TabsContent value="faqs">
            <FaqsTab />
          </TabsContent>
        </Tabs>
      </div>

      <ProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} product={editingProduct} />
    </Layout>
  );
}

function CommentsTab() {
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [productFilter, setProductFilter] = useState<string>("");
  const [selectedReview, setSelectedReview] = useState<ReviewWithProduct | null>(null);

  const { data: reviewsData, isLoading, refetch } = useQuery<{ reviews: ReviewWithProduct[], total: number }>({
    queryKey: ['/api/admin/reviews', page, searchTerm, productFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (searchTerm) params.append('search', searchTerm);
      if (productFilter) params.append('productId', productFilter);
      const res = await fetch(`/api/admin/reviews?${params}`, { credentials: 'include' });
      return res.json();
    }
  });

  const { data: productsList } = useQuery<{ id: string, name: string }[]>({
    queryKey: ['/api/admin/products-list'],
    queryFn: async () => {
      const res = await fetch('/api/admin/products-list', { credentials: 'include' });
      return res.json();
    }
  });

  const toggleVisibility = useMutation({
    mutationFn: async ({ id, isApproved }: { id: string, isApproved: boolean }) => {
      await apiRequest('PUT', `/api/admin/comments/${id}`, { isApproved });
    },
    onSuccess: () => {
      refetch();
      toast({ title: "Review Updated", description: "Visibility changed successfully." });
    }
  });

  const deleteReview = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/admin/comments/${id}`);
    },
    onSuccess: () => {
      refetch();
      setSelectedReview(null);
      toast({ title: "Review Deleted", description: "Review has been removed." });
    }
  });

  const totalPages = Math.ceil((reviewsData?.total || 0) / 20);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input className="pl-10 bg-secondary/20 border-white/10" placeholder="Search by reviewer name..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} data-testid="input-search-comments" />
        </div>
        <Select value={productFilter} onValueChange={(v) => { setProductFilter(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger className="w-[200px] bg-secondary/20 border-white/10">
            <SelectValue placeholder="Filter by product" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Products</SelectItem>
            {productsList?.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading comments...</div>
      ) : (
        <>
          <div className="rounded-md border border-white/10 overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="w-[80px]">Product</TableHead>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviewsData?.reviews.map((review) => (
                  <TableRow key={review.id} className="border-white/10 hover:bg-white/5" data-testid={`row-comment-${review.id}`}>
                    <TableCell>
                      <div className="h-10 w-10 rounded bg-secondary/20 overflow-hidden">
                        <img src={review.productImage} alt={review.productName} className="h-full w-full object-cover" />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{review.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-gold text-gold' : 'text-muted-foreground'}`} />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{review.comment}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(review.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={review.isApproved ? "default" : "secondary"} className={review.isApproved ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
                        {review.isApproved ? "Visible" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedReview(review)} data-testid={`button-view-${review.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => toggleVisibility.mutate({ id: review.id, isApproved: !review.isApproved })} data-testid={`button-toggle-${review.id}`}>
                          {review.isApproved ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-green-500" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { if (confirm("Delete this review?")) deleteReview.mutate(review.id); }} data-testid={`button-delete-comment-${review.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!reviewsData?.reviews || reviewsData.reviews.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No comments found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage(p => p - 1)} data-testid="button-prev-page">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <Button variant="outline" size="icon" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} data-testid="button-next-page">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}

      <Dialog open={!!selectedReview} onOpenChange={() => setSelectedReview(null)}>
        <DialogContent className="bg-card border-white/10">
          <DialogHeader>
            <DialogTitle>Review Details</DialogTitle>
          </DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded bg-secondary/20 overflow-hidden">
                  <img src={selectedReview.productImage} alt={selectedReview.productName} className="h-full w-full object-cover" />
                </div>
                <div>
                  <p className="font-medium">{selectedReview.productName}</p>
                  <p className="text-sm text-muted-foreground">by {selectedReview.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < selectedReview.rating ? 'fill-gold text-gold' : 'text-muted-foreground'}`} />
                ))}
              </div>
              <div>
                <Label className="text-muted-foreground">Title</Label>
                <p className="font-medium">{selectedReview.title}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Comment</Label>
                <p className="text-sm">{selectedReview.comment}</p>
              </div>
              <div className="text-xs text-muted-foreground">
                Posted on {new Date(selectedReview.createdAt).toLocaleString()}
              </div>
              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => toggleVisibility.mutate({ id: selectedReview.id, isApproved: !selectedReview.isApproved })}>
                  {selectedReview.isApproved ? "Hide Review" : "Show Review"}
                </Button>
                <Button variant="destructive" className="flex-1" onClick={() => { if (confirm("Delete?")) deleteReview.mutate(selectedReview.id); }}>
                  Delete Review
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RatesTab() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<GoldRate>({
    date: new Date().toISOString().split('T')[0],
    gold24kPer10g: 76500,
    gold22kPer10g: 70150,
    silverPer1kg: 88000,
    currency: "INR",
    source: "",
    notes: ""
  });

  const { data: currentRate, isLoading, refetch } = useQuery<GoldRate>({
    queryKey: ['/api/rates/latest'],
  });

  useEffect(() => {
    if (currentRate) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        gold24kPer10g: currentRate.gold24kPer10g,
        gold22kPer10g: currentRate.gold22kPer10g,
        silverPer1kg: currentRate.silverPer1kg,
        currency: currentRate.currency,
        source: currentRate.source || "",
        notes: currentRate.notes || ""
      });
    }
  }, [currentRate]);

  const saveRate = useMutation({
    mutationFn: async (data: GoldRate) => {
      await apiRequest('POST', '/api/rates', data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/rates/latest'] });
      toast({ title: "Rate Updated", description: "Gold rates have been updated successfully." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update rates." });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveRate.mutate(formData);
  };

  const handleRevert = () => {
    if (currentRate) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        gold24kPer10g: currentRate.gold24kPer10g,
        gold22kPer10g: currentRate.gold22kPer10g,
        silverPer1kg: currentRate.silverPer1kg,
        currency: currentRate.currency,
        source: currentRate.source || "",
        notes: currentRate.notes || ""
      });
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">Loading rates...</div>;
  }

  return (
    <div className="max-w-2xl">
      <Card className="bg-card border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gold" />
            Today's Gold Rate
          </CardTitle>
          <CardDescription>Update the gold and silver rates displayed on the website</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="bg-secondary/20 border-white/10" data-testid="input-rate-date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={formData.currency} onValueChange={(v) => setFormData({ ...formData, currency: v })}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR (₹)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gold24k">24K Gold (per 10g)</Label>
                <Input id="gold24k" type="number" value={formData.gold24kPer10g} onChange={(e) => setFormData({ ...formData, gold24kPer10g: Number(e.target.value) })} className="bg-secondary/20 border-white/10" required data-testid="input-gold24k" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gold22k">22K Gold (per 10g)</Label>
                <Input id="gold22k" type="number" value={formData.gold22kPer10g} onChange={(e) => setFormData({ ...formData, gold22kPer10g: Number(e.target.value) })} className="bg-secondary/20 border-white/10" required data-testid="input-gold22k" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="silver">Silver (per 1kg)</Label>
                <Input id="silver" type="number" value={formData.silverPer1kg} onChange={(e) => setFormData({ ...formData, silverPer1kg: Number(e.target.value) })} className="bg-secondary/20 border-white/10" required data-testid="input-silver" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source (optional)</Label>
              <Input id="source" value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} placeholder="e.g., MCX, IBJA" className="bg-secondary/20 border-white/10" data-testid="input-source" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Any additional notes..." className="bg-secondary/20 border-white/10" data-testid="input-notes" />
            </div>

            <div className="flex gap-4">
              <Button type="submit" className="bg-gold text-black hover:bg-gold/90 flex-1" disabled={saveRate.isPending} data-testid="button-save-rate">
                {saveRate.isPending ? "Saving..." : "Save Rates"}
              </Button>
              <Button type="button" variant="outline" onClick={handleRevert} data-testid="button-revert-rate">
                Revert
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

interface Testimonial {
  id: string;
  name: string;
  city: string | null;
  rating: number;
  quote: string;
  avatar: string | null;
  type: string;
  productId: string | null;
  featured: boolean;
  visible: boolean;
  createdAt: string;
}

function TestimonialsTab() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  
  const { data: testimonials = [], isLoading, refetch } = useQuery<Testimonial[]>({
    queryKey: ['/api/testimonials', 'admin'],
    queryFn: async () => {
      const res = await fetch('/api/testimonials?admin=true', { credentials: 'include' });
      return res.json();
    }
  });

  const { data: productsList } = useQuery<{ id: string, name: string }[]>({
    queryKey: ['/api/admin/products-list'],
    queryFn: async () => {
      const res = await fetch('/api/admin/products-list', { credentials: 'include' });
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/admin/testimonials', data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/testimonials'] });
      setIsDialogOpen(false);
      toast({ title: "Testimonial Created", description: "The testimonial has been added." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to create testimonial." });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      return await apiRequest('PUT', `/api/admin/testimonials/${id}`, data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/testimonials'] });
      setIsDialogOpen(false);
      setEditingTestimonial(null);
      toast({ title: "Testimonial Updated", description: "The testimonial has been updated." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update testimonial." });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/testimonials/${id}`);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/testimonials'] });
      toast({ title: "Testimonial Deleted", description: "The testimonial has been removed." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete testimonial." });
    }
  });

  const toggleVisibility = (testimonial: Testimonial) => {
    updateMutation.mutate({ id: testimonial.id, data: { visible: !testimonial.visible } });
  };

  const toggleFeatured = (testimonial: Testimonial) => {
    updateMutation.mutate({ id: testimonial.id, data: { featured: !testimonial.featured } });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productIdValue = formData.get("productId") as string;
    const data = {
      name: formData.get("name") as string,
      city: formData.get("city") as string || null,
      rating: Number(formData.get("rating")),
      quote: formData.get("quote") as string,
      avatar: formData.get("avatar") as string || null,
      type: formData.get("type") as string,
      productId: productIdValue === "none" ? null : productIdValue,
      featured: formData.get("featured") === "on",
      visible: true
    };

    if (editingTestimonial) {
      updateMutation.mutate({ id: editingTestimonial.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">Loading testimonials...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Customer Testimonials</h3>
          <p className="text-sm text-muted-foreground">Manage testimonials displayed on the homepage</p>
        </div>
        <Button onClick={() => { setEditingTestimonial(null); setIsDialogOpen(true); }} className="bg-gold text-black hover:bg-gold/90" data-testid="button-add-testimonial">
          <Plus className="mr-2 h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      <div className="rounded-md border border-white/10 overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/30">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="w-[60px]">Avatar</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="max-w-[200px]">Quote</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {testimonials.map((testimonial) => (
              <TableRow key={testimonial.id} className="border-white/10 hover:bg-white/5" data-testid={`row-testimonial-${testimonial.id}`}>
                <TableCell>
                  <div className="h-10 w-10 rounded-full bg-secondary/20 overflow-hidden flex items-center justify-center text-muted-foreground">
                    {testimonial.avatar ? (
                      <img src={testimonial.avatar} alt={testimonial.name} className="h-full w-full object-cover" />
                    ) : (
                      testimonial.name.charAt(0).toUpperCase()
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{testimonial.name}</TableCell>
                <TableCell className="text-muted-foreground">{testimonial.city || '-'}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < testimonial.rating ? 'fill-gold text-gold' : 'text-muted-foreground'}`} />
                    ))}
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate">{testimonial.quote}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">{testimonial.type}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Badge variant={testimonial.visible ? "default" : "secondary"} className={testimonial.visible ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
                      {testimonial.visible ? "Visible" : "Hidden"}
                    </Badge>
                    {testimonial.featured && (
                      <Badge variant="secondary" className="bg-gold/20 text-gold border-gold/30">Featured</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => toggleVisibility(testimonial)} data-testid={`button-toggle-visibility-${testimonial.id}`}>
                      {testimonial.visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-green-500" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => toggleFeatured(testimonial)} data-testid={`button-toggle-featured-${testimonial.id}`}>
                      <Star className={`h-4 w-4 ${testimonial.featured ? 'fill-gold text-gold' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => { setEditingTestimonial(testimonial); setIsDialogOpen(true); }} data-testid={`button-edit-testimonial-${testimonial.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { if (confirm("Delete this testimonial?")) deleteMutation.mutate(testimonial.id); }} data-testid={`button-delete-testimonial-${testimonial.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {testimonials.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">No testimonials yet. Add your first customer testimonial!</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTestimonial ? "Edit Testimonial" : "Add New Testimonial"}</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground sr-only">Dialog for managing testimonials</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" defaultValue={editingTestimonial?.name || ""} required className="bg-secondary/20 border-white/10" data-testid="input-testimonial-name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" defaultValue={editingTestimonial?.city || ""} className="bg-secondary/20 border-white/10" data-testid="input-testimonial-city" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rating">Rating (1-5) *</Label>
                <Select name="rating" defaultValue={String(editingTestimonial?.rating || 5)}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(r => (
                      <SelectItem key={r} value={String(r)}>{r} Star{r > 1 ? 's' : ''}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select name="type" defaultValue={editingTestimonial?.type || "text"}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quote">Quote *</Label>
              <Textarea id="quote" name="quote" defaultValue={editingTestimonial?.quote || ""} required className="bg-secondary/20 border-white/10" rows={3} data-testid="input-testimonial-quote" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="avatar">Avatar URL (optional)</Label>
              <Input id="avatar" name="avatar" defaultValue={editingTestimonial?.avatar || ""} placeholder="https://..." className="bg-secondary/20 border-white/10" data-testid="input-testimonial-avatar" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productId">Related Product (optional)</Label>
              <Select name="productId" defaultValue={editingTestimonial?.productId || "none"}>
                <SelectTrigger className="bg-secondary/20 border-white/10">
                  <SelectValue placeholder="Select a product..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {productsList?.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="featured" name="featured" defaultChecked={editingTestimonial?.featured} className="h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold" data-testid="checkbox-testimonial-featured" />
              <Label htmlFor="featured" className="cursor-pointer">Mark as Featured</Label>
            </div>
            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-gold text-black hover:bg-gold/90" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-testimonial">
                {editingTestimonial ? "Update" : "Add"} Testimonial
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface BestSellerWithProduct {
  id: string;
  productId: string;
  position: number;
  active: boolean;
  createdAt: string;
  product: {
    id: string;
    name: string;
    image: string;
    price: number;
    slug: string;
  };
}

function BestSellersTab() {
  const { toast } = useToast();
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  
  const { data: bestSellers = [], isLoading, refetch } = useQuery<BestSellerWithProduct[]>({
    queryKey: ['/api/admin/best-sellers'],
    queryFn: async () => {
      const res = await fetch('/api/admin/best-sellers', { credentials: 'include' });
      return res.json();
    }
  });

  const { data: productsList } = useQuery<{ id: string, name: string }[]>({
    queryKey: ['/api/admin/products-list'],
    queryFn: async () => {
      const res = await fetch('/api/admin/products-list', { credentials: 'include' });
      return res.json();
    }
  });

  const addMutation = useMutation({
    mutationFn: async (data: { productId: string, position: number, active: boolean }) => {
      return await apiRequest('POST', '/api/admin/best-sellers', data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/best-sellers'] });
      setSelectedProductId("");
      toast({ title: "Product Added", description: "Product has been added to Best Sellers." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to add product to best sellers." });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => {
      return await apiRequest('PUT', `/api/admin/best-sellers/${id}`, data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/best-sellers'] });
      toast({ title: "Updated", description: "Best seller has been updated." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update best seller." });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/best-sellers/${id}`);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/best-sellers'] });
      toast({ title: "Removed", description: "Product has been removed from Best Sellers." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to remove from best sellers." });
    }
  });

  const handleAddProduct = () => {
    if (!selectedProductId) return;
    const maxPosition = bestSellers.length > 0 ? Math.max(...bestSellers.map(bs => bs.position)) + 1 : 0;
    addMutation.mutate({ productId: selectedProductId, position: maxPosition, active: true });
  };

  const moveUp = (item: BestSellerWithProduct) => {
    const currentIndex = bestSellers.findIndex(bs => bs.id === item.id);
    if (currentIndex <= 0) return;
    const prevItem = bestSellers[currentIndex - 1];
    updateMutation.mutate({ id: item.id, data: { position: prevItem.position } });
    updateMutation.mutate({ id: prevItem.id, data: { position: item.position } });
  };

  const moveDown = (item: BestSellerWithProduct) => {
    const currentIndex = bestSellers.findIndex(bs => bs.id === item.id);
    if (currentIndex >= bestSellers.length - 1) return;
    const nextItem = bestSellers[currentIndex + 1];
    updateMutation.mutate({ id: item.id, data: { position: nextItem.position } });
    updateMutation.mutate({ id: nextItem.id, data: { position: item.position } });
  };

  const toggleActive = (item: BestSellerWithProduct) => {
    updateMutation.mutate({ id: item.id, data: { active: !item.active } });
  };

  const availableProducts = productsList?.filter(p => !bestSellers.some(bs => bs.productId === p.id)) || [];

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">Loading best sellers...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-medium">Best Sellers</h3>
          <p className="text-sm text-muted-foreground">Manage products displayed in the Best Sellers section on the homepage</p>
        </div>
        <div className="flex gap-4 items-end">
          <div className="flex-1 max-w-md space-y-2">
            <Label>Add Product to Best Sellers</Label>
            <Select value={selectedProductId} onValueChange={setSelectedProductId}>
              <SelectTrigger className="bg-secondary/20 border-white/10">
                <SelectValue placeholder="Select a product to add..." />
              </SelectTrigger>
              <SelectContent>
                {availableProducts.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
                {availableProducts.length === 0 && (
                  <SelectItem value="" disabled>All products are already added</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAddProduct} disabled={!selectedProductId || addMutation.isPending} className="bg-gold text-black hover:bg-gold/90" data-testid="button-add-best-seller">
            <Plus className="mr-2 h-4 w-4" /> Add to Best Sellers
          </Button>
        </div>
      </div>

      <div className="rounded-md border border-white/10 overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/30">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="w-[60px]">Order</TableHead>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bestSellers.sort((a, b) => a.position - b.position).map((item, index) => {
              const productThumbnail = (item.product as any).images && (item.product as any).images.length > 0 
                ? (item.product as any).images[0] 
                : "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800";
              
              return (
                <TableRow key={item.id} className="border-white/10 hover:bg-white/5" data-testid={`row-best-seller-${item.id}`}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === 0} onClick={() => moveUp(item)} data-testid={`button-move-up-${item.id}`}>
                        <ChevronLeft className="h-3 w-3 rotate-90" />
                      </Button>
                      <span className="text-center text-muted-foreground text-sm">{item.position + 1}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === bestSellers.length - 1} onClick={() => moveDown(item)} data-testid={`button-move-down-${item.id}`}>
                        <ChevronRight className="h-3 w-3 rotate-90" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="h-12 w-12 rounded bg-secondary/20 overflow-hidden">
                      <img src={productThumbnail} alt={item.product.name} className="h-full w-full object-cover" />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.product.name}</TableCell>
                  <TableCell>₹{item.product.price.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={item.active ? "default" : "secondary"} className={item.active ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
                      {item.active ? "Active" : "Hidden"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => toggleActive(item)} data-testid={`button-toggle-active-${item.id}`}>
                        {item.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-green-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { if (confirm("Remove from best sellers?")) deleteMutation.mutate(item.id); }} data-testid={`button-remove-best-seller-${item.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {bestSellers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No best sellers selected. Add products from the dropdown above!</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ProductDialog({ open, onOpenChange, product }: { open: boolean; onOpenChange: (open: boolean) => void; product: Product | null; }) {
  const { addProduct, updateProduct } = useShop();
  const { toast } = useToast();
  const [specs, setSpecs] = useState<Record<string, string>>(product?.specifications || { "Brand": "Twinkle Star" });
  const [tags, setTags] = useState<string[]>(product?.tags || []);
  const [newTag, setNewTag] = useState("");
  const [gallery, setGallery] = useState<string[]>(product?.gallery || []);
  const [variants, setVariants] = useState<any[]>(product?.variants || []);
  const [videos, setVideos] = useState<string[]>(product?.videos || []);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");

  const [category, setCategory] = useState(product?.category || "Necklace");
  const [metalType, setMetalType] = useState(product?.metalType || "Gold");
  const [purity, setPurity] = useState(product?.purity || "");
  const [weight, setWeight] = useState(product?.weight || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [originalPrice, setOriginalPrice] = useState(product?.originalPrice?.toString() || "");
  const [shortDescription, setShortDescription] = useState(product?.shortDescription || "");
  const [description, setDescription] = useState(product?.description || "");
  const [images, setImages] = useState<string[]>(product?.images || [""]);

  const addImage = () => setImages([...images, ""]);
  const updateImage = (index: number, value: string) => {
    const newImages = [...images];
    newImages[index] = value;
    setImages(newImages);
  };
  const removeImage = (index: number) => setImages(images.filter((_, i) => i !== index));

  useEffect(() => {
    if (open) {
      setCategory(product?.category || "Necklace");
      setMetalType(product?.metalType || "Gold");
      setPurity(product?.purity || "");
      setWeight(product?.weight || "");
      setPrice(product?.price?.toString() || "");
      setOriginalPrice(product?.originalPrice?.toString() || "");
      setShortDescription(product?.shortDescription || "");
      setDescription(product?.description || "");
      setImages(product?.images || [""]);
      setSpecs(product?.specifications || { "Brand": "Twinkle Star" });
      setTags(product?.tags || []);
      setGallery(product?.gallery || []);
      setVariants(product?.variants || []);
      setVideos(product?.videos || []);
      setNewTag("");
      setNewGalleryUrl("");
      setNewVideoUrl("");
    }
  }, [open, product]);

  const addVariant = () => {
    setVariants([...variants, {
      weight: "",
      title: "",
      price: 0,
      mrp: 0,
      sku: "",
      stock: "In Stock",
      description: "",
      images: []
    }]);
  };

  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantImageAdd = (vIndex: number, url: string) => {
    if (!url.trim()) return;
    const newVariants = [...variants];
    newVariants[vIndex].images = [...(newVariants[vIndex].images || []), url.trim()];
    setVariants(newVariants);
  };

  const removeVariantImage = (vIndex: number, iIndex: number) => {
    const newVariants = [...variants];
    newVariants[vIndex].images = newVariants[vIndex].images.filter((_: any, i: number) => i !== iIndex);
    setVariants(newVariants);
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const cleanSpecs: Record<string, string> = {};
    Object.entries(specs).forEach(([k, v]) => {
      if (k.trim()) cleanSpecs[k] = v;
    });

    const productData: any = {
      name: (e.currentTarget.elements.namedItem("name") as HTMLInputElement).value,
      category: category,
      metalType: metalType,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      description: description,
      weight: weight,
      purity: purity,
      images: images.filter(img => img.trim() !== ""),
      isNew: (e.currentTarget.elements.namedItem("isNew") as HTMLInputElement)?.checked || false,
      isFeatured: (e.currentTarget.elements.namedItem("isFeatured") as HTMLInputElement)?.checked || (e.currentTarget.elements.namedItem("featured") as HTMLInputElement)?.checked || false,
      stockStatus: (e.currentTarget.elements.namedItem("stockStatus") as HTMLSelectElement)?.value || product?.stockStatus || "In Stock",
      shortDescription: shortDescription,
      shippingInfo: (e.currentTarget.elements.namedItem("shippingInfo") as HTMLTextAreaElement)?.value || product?.shippingInfo || "",
      specifications: cleanSpecs,
      tags: tags,
      gallery: gallery,
      variants: variants.map(v => ({
        ...v,
        price: Number(v.price),
        mrp: Number(v.mrp)
      })),
      videos: videos,
      slug: product?.slug || slugify((e.currentTarget.elements.namedItem("name") as HTMLInputElement).value)
    };

    try {
      if (product) {
        await updateProduct(product.id, productData);
        toast({ title: "Product Updated", description: "The product has been updated successfully." });
      } else {
        await addProduct(productData);
        toast({ title: "Product Created", description: "New product has been added to the catalog." });
      }
      onOpenChange(false);
    } catch (error) {
      console.error("Product save error:", error);
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: "Failed to save product. Please check the console for details." 
      });
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleAddGallery = () => {
    if (newGalleryUrl.trim()) {
      setGallery([...gallery, newGalleryUrl.trim()]);
      setNewGalleryUrl("");
    }
  };

  const removeGallery = (index: number) => {
    setGallery(gallery.filter((_, i) => i !== index));
  };

  const handleAddVideo = () => {
    if (newVideoUrl.trim()) {
      setVideos([...videos, newVideoUrl.trim()]);
      setNewVideoUrl("");
    }
  };

  const removeVideo = (index: number) => {
    setVideos(videos.filter((_, i) => i !== index));
  };

  const addSpec = () => {
    setSpecs(prev => ({ ...prev, "": "" }));
  };

  const removeSpec = (key: string) => {
    const newSpecs = { ...specs };
    delete newSpecs[key];
    setSpecs(newSpecs);
  };

  const handleSpecChange = (key: string, value: string) => {
    setSpecs(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] bg-card border-white/10 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "Add New Product"}</DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground sr-only">Dialog for adding or editing jewelry products with details and specifications</p>
        <form onSubmit={handleSubmit} className="space-y-8 py-4">
          {/* Base Product Section */}
          <div className="space-y-6 border border-white/10 p-6 rounded-xl bg-secondary/5">
            <h3 className="text-lg font-bold text-foreground border-b border-white/10 pb-2">1. Base Product Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="name">Base Product Name</Label>
                <Input id="name" name="name" defaultValue={product?.name} required data-testid="input-product-name" className="bg-secondary/20 border-white/10" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={product?.category || "Gold Coin"}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gold Coin">Gold Coin</SelectItem>
                    <SelectItem value="Gold Bar">Gold Bar</SelectItem>
                    <SelectItem value="Silver Coin">Silver Coin</SelectItem>
                    <SelectItem value="Jewellery">Jewellery</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metalType">Metal Type</Label>
                <Select name="metalType" defaultValue={product?.metalType || "Gold"}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue placeholder="Select Metal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Silver">Silver</SelectItem>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purity">Purity</Label>
                <Input id="purity" name="purity" defaultValue={product?.purity} placeholder="e.g. 24K (999)" required data-testid="input-purity" className="bg-secondary/20 border-white/10" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Base Price (₹)</Label>
                <Input id="price" name="price" type="number" defaultValue={product?.price} required data-testid="input-product-price" className="bg-secondary/20 border-white/10" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="originalPrice">Base MRP (₹)</Label>
                <Input id="originalPrice" name="originalPrice" type="number" defaultValue={product?.originalPrice ?? ""} data-testid="input-original-price" className="bg-secondary/20 border-white/10" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">Base Weight (gm)</Label>
                <Input id="weight" name="weight" defaultValue={product?.weight || ""} required data-testid="input-weight" className="bg-secondary/20 border-white/10" />
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="description">Base Description</Label>
                <Textarea id="description" name="description" defaultValue={product?.description || ""} required data-testid="input-description" className="bg-secondary/20 border-white/10" />
              </div>
            </div>
          </div>

          {/* Variants Section */}
          <div className="space-y-6 border border-gold/20 p-6 rounded-xl bg-gold/5">
            <div className="flex justify-between items-center border-b border-gold/20 pb-2">
              <h3 className="text-lg font-bold text-gold">2. Additional Weight Variants</h3>
              <Button type="button" onClick={addVariant} variant="outline" size="sm" className="border-gold text-gold hover:bg-gold hover:text-black">
                <Plus className="h-4 w-4 mr-2" /> Add Variant
              </Button>
            </div>
            
            <div className="space-y-4">
              {variants.map((variant, vIndex) => (
                <div key={vIndex} className="p-4 border border-white/10 rounded-lg bg-background/50 space-y-4 relative group">
                  <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeVariant(vIndex)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Variant Weight (gm)</Label>
                      <Input value={variant.weight} onChange={(e) => updateVariant(vIndex, "weight", e.target.value)} placeholder="e.g. 0.5" className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label>Variant Title</Label>
                      <Input value={variant.title} onChange={(e) => updateVariant(vIndex, "title", e.target.value)} placeholder="e.g. 0.5g Gold Coin" className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label>Price (₹)</Label>
                      <Input type="number" value={variant.price} onChange={(e) => updateVariant(vIndex, "price", Number(e.target.value))} className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label>MRP (₹)</Label>
                      <Input type="number" value={variant.mrp} onChange={(e) => updateVariant(vIndex, "mrp", Number(e.target.value))} className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label>SKU</Label>
                      <Input value={variant.sku} onChange={(e) => updateVariant(vIndex, "sku", e.target.value)} placeholder="SKU-001" className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <Label>Stock Status</Label>
                      <Select value={variant.stock} onValueChange={(v) => updateVariant(vIndex, "stock", v)}>
                        <SelectTrigger className="bg-secondary/20 border-white/10">
                          <SelectValue placeholder="Stock Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="In Stock">In Stock</SelectItem>
                          <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                          <SelectItem value="Limited Stock">Limited Stock</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={variant.description} onChange={(e) => updateVariant(vIndex, "description", e.target.value)} className="bg-secondary/20 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <Label>Variant Images</Label>
                    <div className="flex gap-2">
                      <Input placeholder="Image URL" onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleVariantImageAdd(vIndex, (e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = "";
                        }
                      }} className="bg-secondary/20 border-white/10" />
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {variant.images?.map((img: string, iIndex: number) => (
                        <div key={iIndex} className="relative group/img">
                          <img src={img} className="h-16 w-16 object-cover rounded border border-white/10" alt={`Variant ${vIndex} image ${iIndex}`} />
                          <button type="button" onClick={() => removeVariantImage(vIndex, iIndex)} className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5 opacity-0 group-hover/img:opacity-100 transition-opacity">
                            <Trash2 className="h-3 w-3 text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {variants.length === 0 && (
                <p className="text-center py-4 text-muted-foreground border border-dashed border-white/10 rounded-md">No variants added. Only base product will be available.</p>
              )}
            </div>
          </div>

          {/* Additional Settings Section */}
          <div className="space-y-6 border border-white/10 p-6 rounded-xl bg-secondary/5">
            <h3 className="text-lg font-bold text-foreground border-b border-white/10 pb-2">3. Additional Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="shippingInfo">Shipping & Returns Info</Label>
                <Textarea id="shippingInfo" name="shippingInfo" defaultValue={product?.shippingInfo || "Free insured shipping across India. Delivery within 5-7 business days. Easy returns within 15 days."} data-testid="input-shipping" className="bg-secondary/20 border-white/10" />
              </div>

              <div className="grid grid-cols-2 gap-4 col-span-2 py-2">
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="isNew" name="isNew" defaultChecked={product?.isNew} className="h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold" data-testid="checkbox-new-arrival" />
                  <Label htmlFor="isNew" className="cursor-pointer">Mark as New Arrival</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="isFeatured" name="isFeatured" defaultChecked={product?.isFeatured} className="h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold" data-testid="checkbox-featured" />
                  <Label htmlFor="isFeatured" className="cursor-pointer">Mark as Featured</Label>
                </div>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="stockStatus">Stock Status</Label>
                <Select name="stockStatus" defaultValue={product?.stockStatus || "In Stock"}>
                  <SelectTrigger className="bg-secondary/20 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="In Stock">In Stock</SelectItem>
                    <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                    <SelectItem value="Limited Stock">Limited Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="shortDescription">Short Description</Label>
                <Input id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription || ""} className="bg-secondary/20 border-white/10" data-testid="input-short-desc" />
              </div>
            </div>
          </div>

          <div className="col-span-2 space-y-4 border border-white/10 p-4 rounded-md bg-secondary/10">
            <Label>Product Gallery (Images)</Label>
              <div className="flex gap-2">
                <Input placeholder="Image URL (https://...)" value={newGalleryUrl} onChange={(e) => setNewGalleryUrl(e.target.value)} data-testid="input-gallery-url" />
                <Button type="button" onClick={handleAddGallery} variant="secondary" data-testid="button-add-gallery">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {gallery.map((url, index) => (
                  <div key={index} className="relative group">
                    <div className="h-16 w-16 rounded overflow-hidden border border-white/20">
                      <img src={url} alt="Gallery" className="h-full w-full object-cover" />
                    </div>
                    <button type="button" onClick={() => removeGallery(index)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-2 space-y-4 border border-white/10 p-4 rounded-md bg-secondary/10">
              <Label>Product Videos</Label>
              <div className="flex gap-2">
                <Input placeholder="Video URL (https://...)" value={newVideoUrl} onChange={(e) => setNewVideoUrl(e.target.value)} data-testid="input-video-url" />
                <Button type="button" onClick={handleAddVideo} variant="secondary" data-testid="button-add-video">Add</Button>
              </div>
              <div className="flex flex-col gap-2 mt-2">
                {videos.map((url, index) => (
                  <div key={index} className="flex items-center justify-between bg-background/50 p-2 rounded border border-white/10">
                    <span className="text-xs truncate max-w-[200px]">{url}</span>
                    <button type="button" onClick={() => removeVideo(index)} className="text-red-500 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category" data-testid="select-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Necklace">Necklace</SelectItem>
                  <SelectItem value="Ring">Ring</SelectItem>
                  <SelectItem value="Earring">Earring</SelectItem>
                  <SelectItem value="Bracelet">Bracelet</SelectItem>
                  <SelectItem value="Bangle">Bangle</SelectItem>
                  <SelectItem value="Pendant">Pendant</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="metalType">Metal Type</Label>
              <Select value={metalType} onValueChange={setMetalType}>
                <SelectTrigger id="metalType" data-testid="select-metal-type">
                  <SelectValue placeholder="Select metal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gold">Gold</SelectItem>
                  <SelectItem value="Silver">Silver</SelectItem>
                  <SelectItem value="Platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purity">Purity</Label>
              <Input id="purity" value={purity} onChange={(e) => setPurity(e.target.value)} placeholder="e.g. 22K, 18K" data-testid="input-purity" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Weight</Label>
              <Input id="weight" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 5.5g" data-testid="input-weight" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹)</Label>
              <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" required data-testid="input-price" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="originalPrice">Original Price (₹)</Label>
              <Input id="originalPrice" type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="0" data-testid="input-original-price" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortDescription">Short Description</Label>
            <Textarea id="shortDescription" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Brief overview..." className="h-20" data-testid="textarea-short-description" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Full Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed product description..." className="h-32" required data-testid="textarea-description" />
          </div>

          {/* 3. Media Assets */}
          <div className="space-y-6 border border-white/10 p-6 rounded-xl bg-secondary/5">
            <h3 className="text-lg font-bold text-foreground border-b border-white/10 pb-2">3. Media Assets</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Primary Images (Required)</Label>
                <Button type="button" onClick={addImage} variant="outline" size="sm" className="h-8 border-white/20">
                  <Plus className="h-4 w-4 mr-2" /> Add URL
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {images.map((img, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <div className="h-10 w-10 bg-secondary/30 rounded border border-white/10 overflow-hidden flex-shrink-0">
                      {img ? <img src={img} className="h-full w-full object-cover" alt="" /> : <div className="h-full w-full" />}
                    </div>
                    <Input value={img} onChange={(e) => updateImage(index, e.target.value)} placeholder="https://..." className="bg-secondary/20 border-white/10 flex-1" />
                    <Button type="button" variant="ghost" size="icon" className="text-red-500 hover:bg-red-500/10" onClick={() => removeImage(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-2 space-y-4 border border-white/10 p-4 rounded-md bg-secondary/10">
            <Label>Product Tags</Label>
            <div className="flex gap-2">
              <Input placeholder="Add a tag (e.g. Bestseller, Trending)" value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }} data-testid="input-tag" />
              <Button type="button" onClick={handleAddTag} variant="secondary" data-testid="button-add-tag">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <span key={tag} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gold/20 text-gold border border-gold/30">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-white">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="col-span-2 space-y-4 border border-white/10 p-4 rounded-md bg-secondary/10">
            <div className="flex justify-between items-center">
              <Label>Specifications</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addSpec} className="h-6 text-xs border border-white/20">
                <Plus className="h-3 w-3 mr-1" /> Add Field
              </Button>
            </div>
            <div className="space-y-2">
              {Object.entries(specs).map(([key, value], index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input placeholder="Label (e.g. Brand)" value={key} onChange={(e) => { const newKey = e.target.value; const newSpecs = { ...specs }; delete newSpecs[key]; newSpecs[newKey] = value; setSpecs(newSpecs); }} className="h-8 text-xs w-1/3" />
                  <Input placeholder="Value" value={value} onChange={(e) => { setSpecs({ ...specs, [key]: e.target.value }); }} className="h-8 text-xs flex-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => removeSpec(key)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-8 border-t border-white/10">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-11 px-8">Cancel</Button>
            <Button type="submit" className="bg-gold text-black hover:bg-gold/90 h-11 px-10 font-bold" data-testid="button-submit-product">
              {product ? "Update Product" : "Create Product"}
            </Button>
          </div>
        </form>


      </DialogContent>
    </Dialog>
  );
}

interface FilterOption {
  id: string;
  type: string;
  value: string;
  label: string;
  position: number;
  active: boolean;
  createdAt: string;
}

function FiltersTab() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFilter, setEditingFilter] = useState<FilterOption | null>(null);
  const [formData, setFormData] = useState({
    type: "purity",
    value: "",
    label: "",
    position: 0,
    active: true
  });

  const { data: filters, isLoading, isError, refetch } = useQuery<FilterOption[]>({
    queryKey: ['/api/admin/filters'],
    queryFn: async () => {
      const res = await fetch('/api/admin/filters', { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Failed to fetch filters');
      }
      return res.json();
    }
  });

  const createFilter = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', '/api/admin/filters', data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/filters'] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "Filter Created", description: "Filter has been added successfully." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to create filter." });
    }
  });

  const updateFilter = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: typeof formData }) => {
      return apiRequest('PUT', `/api/admin/filters/${id}`, data);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/filters'] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "Filter Updated", description: "Filter has been updated successfully." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update filter." });
    }
  });

  const deleteFilter = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/admin/filters/${id}`);
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/filters'] });
      toast({ title: "Filter Deleted", description: "Filter has been removed." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete filter." });
    }
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, active }: { id: string, active: boolean }) => {
      return apiRequest('PUT', `/api/admin/filters/${id}`, { active });
    },
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/filters'] });
    }
  });

  const resetForm = () => {
    setEditingFilter(null);
    setFormData({
      type: "purity",
      value: "",
      label: "",
      position: 0,
      active: true
    });
  };

  const handleAddNew = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEdit = (filter: FilterOption) => {
    setEditingFilter(filter);
    setFormData({
      type: filter.type,
      value: filter.value,
      label: filter.label,
      position: filter.position,
      active: filter.active
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.value.trim() || !formData.label.trim()) {
      toast({ variant: "destructive", title: "Validation Error", description: "Value and Label are required." });
      return;
    }
    if (editingFilter) {
      updateFilter.mutate({ id: editingFilter.id, data: formData });
    } else {
      createFilter.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this filter?")) {
      deleteFilter.mutate(id);
    }
  };

  const groupedFilters = filters?.reduce((acc, filter) => {
    if (!acc[filter.type]) acc[filter.type] = [];
    acc[filter.type].push(filter);
    return acc;
  }, {} as Record<string, FilterOption[]>) || {};

  const filterTypes = [
    { value: "purity", label: "Metal Purity" },
    { value: "occasion", label: "Occasion" },
    { value: "metalType", label: "Metal Type" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Filter Management</h2>
          <p className="text-sm text-muted-foreground">Manage product filters for the shop</p>
        </div>
        <Button onClick={handleAddNew} className="bg-gold text-black hover:bg-gold/90" data-testid="button-add-filter">
          <Plus className="mr-2 h-4 w-4" /> Add Filter
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading filters...</div>
      ) : isError ? (
        <div className="text-center py-12 text-red-400">Failed to load filters. Please try again.</div>
      ) : (
        <div className="space-y-8">
          {filterTypes.map(({ value: typeValue, label: typeLabel }) => {
            const typeFilters = groupedFilters[typeValue] || [];
            return (
              <div key={typeValue} className="space-y-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-medium">{typeLabel}</h3>
                  <Badge variant="secondary" className="bg-gold/10 text-gold border-gold/30">{typeFilters.length}</Badge>
                </div>
                {typeFilters.length === 0 ? (
                  <p className="text-sm text-muted-foreground pl-4">No filters in this category</p>
                ) : (
                  <div className="rounded-md border border-white/10 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-secondary/30">
                        <TableRow className="border-white/10 hover:bg-transparent">
                          <TableHead>Label</TableHead>
                          <TableHead>Value</TableHead>
                          <TableHead>Position</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {typeFilters.sort((a, b) => a.position - b.position).map((filter) => (
                          <TableRow key={filter.id} className="border-white/10 hover:bg-white/5" data-testid={`row-filter-${filter.id}`}>
                            <TableCell className="font-medium">{filter.label}</TableCell>
                            <TableCell className="text-muted-foreground">{filter.value}</TableCell>
                            <TableCell>{filter.position}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={filter.active ? "default" : "secondary"} 
                                className={filter.active ? "bg-green-500/20 text-green-400 border-green-500/30 cursor-pointer" : "bg-red-500/20 text-red-400 border-red-500/30 cursor-pointer"}
                                onClick={() => toggleActive.mutate({ id: filter.id, active: !filter.active })}
                                data-testid={`badge-status-${filter.id}`}
                              >
                                {filter.active ? "Active" : "Inactive"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(filter)} data-testid={`button-edit-filter-${filter.id}`}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(filter.id)} data-testid={`button-delete-filter-${filter.id}`}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle>{editingFilter ? "Edit Filter" : "Add New Filter"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="filterType">Filter Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(v) => setFormData({ ...formData, type: v })}
              >
                <SelectTrigger data-testid="select-filter-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {filterTypes.map(ft => (
                    <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterValue">Value</Label>
              <Input 
                id="filterValue" 
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder="e.g., 22K, Wedding, Gold"
                required
                data-testid="input-filter-value"
              />
              <p className="text-xs text-muted-foreground">Internal value used for filtering</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterLabel">Display Label</Label>
              <Input 
                id="filterLabel" 
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                placeholder="e.g., 22K Gold, Wedding Collection"
                required
                data-testid="input-filter-label"
              />
              <p className="text-xs text-muted-foreground">Shown to customers in the filter panel</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterPosition">Position</Label>
              <Input 
                id="filterPosition" 
                type="number"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: parseInt(e.target.value) || 0 })}
                data-testid="input-filter-position"
              />
              <p className="text-xs text-muted-foreground">Order in the filter list (lower = first)</p>
            </div>

            <div className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                id="filterActive" 
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold"
                data-testid="checkbox-filter-active"
              />
              <Label htmlFor="filterActive" className="cursor-pointer">Active</Label>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button 
                type="submit" 
                className="bg-gold text-black hover:bg-gold/90" 
                disabled={createFilter.isPending || updateFilter.isPending}
                data-testid="button-submit-filter"
              >
                {editingFilter ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FaqsTab() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [formData, setFormData] = useState({ question: "", answer: "", visible: true });

  const { data: faqsData, isLoading, refetch } = useQuery({
    queryKey: ['/api/admin/faqs'],
    queryFn: async () => {
      const res = await fetch('/api/admin/faqs', { credentials: 'include' });
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/admin/faqs", { ...data, displayOrder: faqsData?.length || 0 });
    },
    onSuccess: () => {
      toast({ title: "FAQ created successfully" });
      setFormData({ question: "", answer: "", visible: true });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/faqs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/faqs'] });
      refetch();
    },
    onError: () => toast({ title: "Error creating FAQ", variant: "destructive" })
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("PUT", `/api/admin/faqs/${editingFaq.id}`, data);
    },
    onSuccess: () => {
      toast({ title: "FAQ updated successfully" });
      setEditingFaq(null);
      setFormData({ question: "", answer: "", visible: true });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/faqs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/faqs'] });
      refetch();
    },
    onError: () => toast({ title: "Error updating FAQ", variant: "destructive" })
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/admin/faqs/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "FAQ deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/faqs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/faqs'] });
      refetch();
    },
    onError: () => toast({ title: "Error deleting FAQ", variant: "destructive" })
  });

  const handleAddNew = () => {
    setEditingFaq(null);
    setFormData({ question: "", answer: "", visible: true });
    setIsDialogOpen(true);
  };

  const handleEdit = (faq: any) => {
    setEditingFaq(faq);
    setFormData({ question: faq.question, answer: faq.answer, visible: faq.visible });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFaq) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Loading FAQs...</div>;
  }

  const faqs = Array.isArray(faqsData) ? faqsData : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Manage FAQs</h3>
        <Button onClick={handleAddNew} className="bg-gold text-black hover:bg-gold/90" data-testid="button-add-faq">
          <Plus className="mr-2 h-4 w-4" /> Add FAQ
        </Button>
      </div>

      <div className="space-y-2">
        {faqs.map((faq) => (
          <Card key={faq.id} className="border-white/10" data-testid={`card-faq-${faq.id}`}>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="font-medium text-white mb-2">{faq.question}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{faq.answer}</p>
                  </div>
                  <Badge variant={faq.visible ? "default" : "secondary"} className={faq.visible ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
                    {faq.visible ? "Visible" : "Hidden"}
                  </Badge>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(faq)} data-testid={`button-edit-faq-${faq.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-500" onClick={() => deleteMutation.mutate(faq.id)} data-testid={`button-delete-faq-${faq.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {faqs.length === 0 && <p className="text-center text-muted-foreground py-8">No FAQs yet. Create one to get started!</p>}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "Edit FAQ" : "Add New FAQ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="question">Question</Label>
              <Input id="question" value={formData.question} onChange={(e) => setFormData({ ...formData, question: e.target.value })} placeholder="e.g., What is your return policy?" required data-testid="input-faq-question" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="answer">Answer</Label>
              <Textarea id="answer" value={formData.answer} onChange={(e) => setFormData({ ...formData, answer: e.target.value })} placeholder="Detailed answer..." required className="min-h-24" data-testid="textarea-faq-answer" />
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="visible" checked={formData.visible} onChange={(e) => setFormData({ ...formData, visible: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold" data-testid="checkbox-faq-visible" />
              <Label htmlFor="visible" className="cursor-pointer">Visible on Home Page</Label>
            </div>
            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-gold text-black hover:bg-gold/90" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-faq">
                {editingFaq ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
