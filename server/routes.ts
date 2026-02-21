import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertProductSchema, insertReviewSchema, insertGoldRateSchema, insertTestimonialSchema, insertBestSellerSchema, insertUserSchema, insertFilterSchema, insertOrderSchema, insertFaqSchema, orders } from "@shared/schema";
import { z } from "zod";

declare module "express-session" {
  interface SessionData {
    adminId?: string;
    userId?: string;
    isAdmin?: boolean;
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.adminId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use(session({
    secret: process.env.SESSION_SECRET || "twinklestar-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000
    }
  }));

  // Initialize default admin if none exists in admin_users table
  const existingAdmin = await storage.getAdminByEmail("admin@twinklestar.com");
  if (!existingAdmin) {
    await storage.createAdmin({
      email: "admin@twinklestar.com",
      password: "TwinkleStar2024!"
    });
  }

  // Initialize admin user in users table for regular login flow
  const existingAdminUser = await storage.getUserByEmail("admin@twinklestar.com");
  if (!existingAdminUser) {
    await storage.createAdminUser({
      username: "admin",
      email: "admin@twinklestar.com",
      password: "TwinkleStar2024!"
    });
  }

  // Admin Authentication
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const admin = await storage.getAdminByEmail(email);
      
      if (!admin || admin.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      req.session.adminId = admin.id;
      res.json({ success: true, email: admin.email });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/admin/session", (req, res) => {
    if (req.session.adminId) {
      res.json({ authenticated: true });
    } else {
      res.json({ authenticated: false });
    }
  });

  // Orders API
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      const userId = req.session.userId || "guest";
      
      const validated = insertOrderSchema.parse({
        ...orderData,
        userId: userId,
      });

      const order = await storage.createOrder(validated);
      res.status(201).json(order);
    } catch (error) {
      console.error("Order creation error:", error);
      res.status(400).json({ error: "Failed to create order" });
    }
  });

  app.patch("/api/orders/:id/payment", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { paymentStatus } = req.body;
      
      const order = await storage.updateOrderPaymentStatus(id, paymentStatus);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update payment status" });
    }
  });

  app.get("/api/orders", async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ error: "All fields are required" });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }
      
      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }
      
      // SECURITY: Never allow isAdmin from client - always create as non-admin
      const user = await storage.createUser({ username, email, password });
      
      req.session.userId = user.id;
      req.session.isAdmin = false; // Always false for self-registered users
      delete req.session.adminId; // Clear any stale adminId to prevent privilege escalation
      
      res.status(201).json({ 
        success: true, 
        user: { id: user.id, username: user.username, email: user.email, isAdmin: false }
      });
    } catch (error) {
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      
      req.session.userId = user.id;
      req.session.isAdmin = user.isAdmin;
      
      // SECURITY: Clear or set adminId based on actual user privilege
      if (user.isAdmin) {
        req.session.adminId = user.id;
      } else {
        // Clear any stale adminId to prevent privilege escalation
        delete req.session.adminId;
      }
      
      res.json({ 
        success: true, 
        user: { id: user.id, username: user.username, email: user.email, isAdmin: user.isAdmin }
      });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/session", async (req, res) => {
    if (req.session.userId) {
      const user = await storage.getUser(req.session.userId);
      if (user) {
        res.json({ 
          authenticated: true, 
          user: { id: user.id, username: user.username, email: user.email, isAdmin: user.isAdmin }
        });
      } else {
        res.json({ authenticated: false });
      }
    } else {
      res.json({ authenticated: false });
    }
  });

  app.get("/api/auth/profile", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Products API - Public
  app.get("/api/products", async (req, res) => {
    try {
      const filters = {
        category: req.query.category as string | undefined,
        metalType: req.query.metalType as string | undefined,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        featured: req.query.featured === "true" ? true : undefined,
        search: req.query.search as string | undefined,
      };
      
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:slugOrId", async (req, res) => {
    try {
      const { slugOrId } = req.params;
      let product = await storage.getProductBySlug(slugOrId);
      if (!product) {
        product = await storage.getProductById(slugOrId);
      }
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  // Products API - Admin Only
  app.post("/api/products", requireAdmin, async (req, res) => {
    try {
      console.log("Creating product with data:", JSON.stringify(req.body, null, 2));
      const productData = {
        ...req.body,
        slug: req.body.slug || slugify(req.body.name),
      };
      
      const validated = insertProductSchema.parse(productData);
      const product = await storage.createProduct(validated);
      res.status(201).json(product);
    } catch (error) {
      console.error("Product creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create product", message: error instanceof Error ? error.message : String(error) });
    }
  });

  app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`Updating product ${id} with data:`, JSON.stringify(req.body, null, 2));
      const productData = {
        ...req.body,
        slug: req.body.name ? slugify(req.body.name) : undefined,
      };
      
      const product = await storage.updateProduct(id, productData);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Product update error:", error);
      res.status(500).json({ error: "Failed to update product", message: error instanceof Error ? error.message : String(error) });
    }
  });

  app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProduct(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Reviews API - Public
  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const reviews = await storage.getReviewsByProductId(id);
      
      const avgRating = reviews.length > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
        : 0;
      
      res.json({
        reviews,
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/products/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const { honeypot, ...reviewData } = req.body;
      
      // Anti-spam: honeypot check
      if (honeypot) {
        return res.status(400).json({ error: "Invalid submission" });
      }
      
      // Validate product exists
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      const validated = insertReviewSchema.parse({
        ...reviewData,
        productId: id
      });
      
      const review = await storage.createReview(validated);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // Reviews API - Admin Only
  app.delete("/api/reviews/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteReview(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Review not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  app.patch("/api/reviews/:id/approval", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { isApproved } = req.body;
      
      const review = await storage.updateReviewApproval(id, isApproved);
      if (!review) {
        return res.status(404).json({ error: "Review not found" });
      }
      
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Failed to update review" });
    }
  });

  // Get all reviews for admin panel with pagination
  app.get("/api/admin/reviews", requireAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const productId = req.query.productId as string | undefined;
      const search = req.query.search as string | undefined;
      
      const result = await storage.getAllReviews({ page, limit, productId, search });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // Update review visibility (hide/show)
  app.put("/api/admin/comments/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { isApproved } = req.body;
      
      const review = await storage.updateReviewVisibility(id, isApproved);
      if (!review) {
        return res.status(404).json({ error: "Review not found" });
      }
      
      // Log admin action
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: isApproved ? "approve_review" : "hide_review",
        targetType: "review",
        targetId: id,
        details: { isApproved } as Record<string, any>
      });
      
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Failed to update review" });
    }
  });

  // Delete review with audit logging
  app.delete("/api/admin/comments/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get review details before deleting for audit log
      const review = await storage.getReviewById(id);
      if (!review) {
        return res.status(404).json({ error: "Review not found" });
      }
      
      const deleted = await storage.deleteReview(id);
      
      // Log admin action
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "delete_review",
        targetType: "review",
        targetId: id,
        details: { reviewerName: review.name, rating: review.rating } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  // Gold Rates API - Public
  app.get("/api/rates/latest", async (req, res) => {
    try {
      const rate = await storage.getLatestGoldRate();
      if (!rate) {
        // Return default rates if none exist
        return res.json({
          date: new Date().toISOString().split('T')[0],
          gold24kPer10g: 76500,
          gold22kPer10g: 70150,
          silverPer1kg: 88000,
          currency: "INR",
          source: "Market Default",
          notes: null
        });
      }
      res.json(rate);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gold rate" });
    }
  });

  // Gold Rates API - Admin Only
  app.post("/api/rates", requireAdmin, async (req, res) => {
    try {
      const validated = insertGoldRateSchema.parse(req.body);
      const rate = await storage.createGoldRate(validated);
      
      // Log admin action
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_gold_rate",
        targetType: "gold_rate",
        targetId: rate.id,
        details: { gold24kPer10g: rate.gold24kPer10g, gold22kPer10g: rate.gold22kPer10g } as Record<string, any>
      });
      
      res.status(201).json(rate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create gold rate" });
    }
  });

  app.get("/api/rates/history", requireAdmin, async (req, res) => {
    try {
      const rates = await storage.getGoldRateHistory();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rate history" });
    }
  });

  // Get all products list for admin dropdowns
  app.get("/api/admin/products-list", requireAdmin, async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products.map(p => ({ id: p.id, name: p.name })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // ===== TESTIMONIALS API =====
  
  // Public: Get visible testimonials
  app.get("/api/testimonials", async (req, res) => {
    try {
      const adminView = req.query.admin === "true" && req.session.adminId;
      const testimonials = await storage.getTestimonials({ adminView: !!adminView });
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  // Admin: Create testimonial
  app.post("/api/admin/testimonials", requireAdmin, async (req, res) => {
    try {
      const validated = insertTestimonialSchema.parse(req.body);
      const testimonial = await storage.createTestimonial(validated);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "create_testimonial",
        targetType: "testimonial",
        targetId: testimonial.id,
        details: { name: testimonial.name } as Record<string, any>
      });
      
      res.status(201).json(testimonial);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create testimonial" });
    }
  });

  // Admin: Update testimonial
  app.put("/api/admin/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const testimonial = await storage.updateTestimonial(id, req.body);
      
      if (!testimonial) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_testimonial",
        targetType: "testimonial",
        targetId: id,
        details: { name: testimonial.name, visible: testimonial.visible } as Record<string, any>
      });
      
      res.json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to update testimonial" });
    }
  });

  // Admin: Delete testimonial
  app.delete("/api/admin/testimonials/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const testimonial = await storage.getTestimonialById(id);
      
      if (!testimonial) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      
      await storage.deleteTestimonial(id);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "delete_testimonial",
        targetType: "testimonial",
        targetId: id,
        details: { name: testimonial.name } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete testimonial" });
    }
  });

  // ===== BEST SELLERS API =====
  
  // Public: Get active best sellers with products
  app.get("/api/best-sellers", async (req, res) => {
    try {
      const bestSellers = await storage.getBestSellers();
      res.json(bestSellers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch best sellers" });
    }
  });

  // Admin: Get all best sellers for management
  app.get("/api/admin/best-sellers", requireAdmin, async (req, res) => {
    try {
      const allProducts = await storage.getProducts();
      const productMap = new Map(allProducts.map(p => [p.id, p]));
      
      const bestSellers = await storage.getBestSellers();
      const allBestSellersRaw = await storage.getProducts(); // Get all for admin view
      
      // Get all best seller entries including inactive
      const { db } = await import("./db");
      const { bestSellers: bestSellersTable } = await import("@shared/schema");
      const { asc } = await import("drizzle-orm");
      
      const allBestSellers = await db.select().from(bestSellersTable).orderBy(asc(bestSellersTable.position));
      
      const enrichedBestSellers = allBestSellers.map(bs => ({
        ...bs,
        product: productMap.get(bs.productId)
      })).filter(bs => bs.product);
      
      res.json(enrichedBestSellers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch best sellers" });
    }
  });

  // Admin: Add product to best sellers
  app.post("/api/admin/best-sellers", requireAdmin, async (req, res) => {
    try {
      const validated = insertBestSellerSchema.parse(req.body);
      const bestSeller = await storage.createBestSeller(validated);
      
      const product = await storage.getProductById(validated.productId);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "add_best_seller",
        targetType: "best_seller",
        targetId: bestSeller.id,
        details: { productId: validated.productId, productName: product?.name } as Record<string, any>
      });
      
      res.status(201).json(bestSeller);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to add best seller" });
    }
  });

  // Admin: Update best seller (position, active status)
  app.put("/api/admin/best-sellers/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const bestSeller = await storage.updateBestSeller(id, req.body);
      
      if (!bestSeller) {
        return res.status(404).json({ error: "Best seller not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_best_seller",
        targetType: "best_seller",
        targetId: id,
        details: { position: bestSeller.position, active: bestSeller.active } as Record<string, any>
      });
      
      res.json(bestSeller);
    } catch (error) {
      res.status(500).json({ error: "Failed to update best seller" });
    }
  });

  // Admin: Remove from best sellers
  app.delete("/api/admin/best-sellers/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const bestSeller = await storage.getBestSellerById(id);
      
      if (!bestSeller) {
        return res.status(404).json({ error: "Best seller not found" });
      }
      
      await storage.deleteBestSeller(id);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "remove_best_seller",
        targetType: "best_seller",
        targetId: id,
        details: { productId: bestSeller.productId } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove best seller" });
    }
  });

  // ===== FILTERS API =====
  
  // Public: Get active filters
  app.get("/api/filters", async (req, res) => {
    try {
      const type = req.query.type as string | undefined;
      const activeOnly = req.query.active !== "false";
      const filters = await storage.getFilters({ type, activeOnly });
      res.json(filters);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch filters" });
    }
  });

  // Admin: Get all filters (including inactive)
  app.get("/api/admin/filters", requireAdmin, async (req, res) => {
    try {
      const filters = await storage.getFilters({ activeOnly: false });
      res.json(filters);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch filters" });
    }
  });

  // Admin: Create filter
  app.post("/api/admin/filters", requireAdmin, async (req, res) => {
    try {
      const validated = insertFilterSchema.parse(req.body);
      const filter = await storage.createFilter(validated);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "create_filter",
        targetType: "filter",
        targetId: filter.id,
        details: { type: filter.type, value: filter.value, label: filter.label } as Record<string, any>
      });
      
      res.status(201).json(filter);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create filter" });
    }
  });

  // Admin: Update filter
  app.put("/api/admin/filters/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const existingFilter = await storage.getFilterById(id);
      if (!existingFilter) {
        return res.status(404).json({ error: "Filter not found" });
      }
      
      const validated = insertFilterSchema.partial().parse(req.body);
      const filter = await storage.updateFilter(id, validated);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_filter",
        targetType: "filter",
        targetId: id,
        details: { type: filter!.type, value: filter!.value, active: filter!.active } as Record<string, any>
      });
      
      res.json(filter);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update filter" });
    }
  });

  // Admin: Delete filter
  app.delete("/api/admin/filters/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const filter = await storage.getFilterById(id);
      
      if (!filter) {
        return res.status(404).json({ error: "Filter not found" });
      }
      
      await storage.deleteFilter(id);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "delete_filter",
        targetType: "filter",
        targetId: id,
        details: { type: filter.type, value: filter.value } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete filter" });
    }
  });

  // ===== ORDERS API =====
  
  // User: Get user's orders
  app.get("/api/orders", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const userOrders = await storage.getOrdersByUserId(req.session.userId);
      res.json(userOrders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // User: Get single order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      if (order.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // User: Create order
  app.post("/api/orders", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const validated = insertOrderSchema.parse({
        ...req.body,
        userId: req.session.userId
      });
      
      const order = await storage.createOrder(validated);
      res.status(201).json(order);
    } catch (error) {
      console.error("Order creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create order", details: error instanceof Error ? error.message : String(error) });
    }
  });

  // Admin: Get all orders
  app.get("/api/admin/orders", requireAdmin, async (req, res) => {
    try {
      const allOrders = await storage.getAllOrders();
      res.json(allOrders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Admin: Get order details
  app.get("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      const user = await storage.getUser(order.userId);
      res.json({ order, user });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Admin: Confirm order (accept)
  app.put("/api/admin/orders/:id/confirm", requireAdmin, async (req, res) => {
    try {
      const order = await storage.confirmOrder(req.params.id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "confirm_order",
        targetType: "order",
        targetId: req.params.id,
        details: { newStatus: "Confirmed" } as Record<string, any>
      });
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to confirm order" });
    }
  });

  // Admin: Reject order
  app.put("/api/admin/orders/:id/reject", requireAdmin, async (req, res) => {
    try {
      const order = await storage.rejectOrder(req.params.id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "reject_order",
        targetType: "order",
        targetId: req.params.id,
        details: { newStatus: "Rejected" } as Record<string, any>
      });
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject order" });
    }
  });

  // Admin: Update order status
  app.patch("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    try {
      const { orderStatus } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, orderStatus);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_order_status",
        targetType: "order",
        targetId: req.params.id,
        details: { newStatus: orderStatus } as Record<string, any>
      });
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // ===== FAQS API =====

  // Public: Get visible FAQs
  app.get("/api/faqs", async (req, res) => {
    try {
      const faqs = await storage.getFaqs(true);
      res.json(faqs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch FAQs" });
    }
  });

  // Admin: Get all FAQs
  app.get("/api/admin/faqs", requireAdmin, async (req, res) => {
    try {
      const faqs = await storage.getFaqs();
      res.json(faqs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch FAQs" });
    }
  });

  // Admin: Create FAQ
  app.post("/api/admin/faqs", requireAdmin, async (req, res) => {
    try {
      const validated = insertFaqSchema.parse(req.body);
      const faq = await storage.createFaq(validated);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "create_faq",
        targetType: "faq",
        targetId: faq.id,
        details: { question: faq.question } as Record<string, any>
      });
      
      res.status(201).json(faq);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create FAQ" });
    }
  });

  // Admin: Update FAQ
  app.put("/api/admin/faqs/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const faq = await storage.updateFaq(id, req.body);
      
      if (!faq) {
        return res.status(404).json({ error: "FAQ not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "update_faq",
        targetType: "faq",
        targetId: id,
        details: { question: faq.question } as Record<string, any>
      });
      
      res.json(faq);
    } catch (error) {
      res.status(500).json({ error: "Failed to update FAQ" });
    }
  });

  // Admin: Delete FAQ
  app.delete("/api/admin/faqs/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const faq = await storage.getFaqById(id);
      
      if (!faq) {
        return res.status(404).json({ error: "FAQ not found" });
      }
      
      const deleted = await storage.deleteFaq(id);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "delete_faq",
        targetType: "faq",
        targetId: id,
        details: { question: faq.question } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete FAQ" });
    }
  });

  // Admin: Reorder FAQs
  app.post("/api/admin/faqs/reorder", requireAdmin, async (req, res) => {
    try {
      const { faqIds } = req.body;
      if (!Array.isArray(faqIds)) {
        return res.status(400).json({ error: "Invalid faqIds" });
      }
      
      await storage.updateFaqOrder(faqIds);
      
      await storage.createAuditLog({
        adminId: req.session.adminId!,
        action: "reorder_faqs",
        targetType: "faqs",
        targetId: null,
        details: { count: faqIds.length } as Record<string, any>
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reorder FAQs" });
    }
  });

  // ===== RELATED PRODUCTS API =====
  
  app.get("/api/products/:id/related", async (req, res) => {
    try {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 4;
      const relatedProducts = await storage.getRelatedProducts(id, limit);
      res.json(relatedProducts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch related products" });
    }
  });

  return httpServer;
}
