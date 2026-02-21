import { 
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Review, type InsertReview,
  type AdminUser, type InsertAdminUser,
  type GoldRate, type InsertGoldRate,
  type AdminAuditLog, type InsertAdminAuditLog,
  type Testimonial, type InsertTestimonial,
  type BestSeller, type InsertBestSeller,
  type Filter, type InsertFilter,
  type Order, type InsertOrder,
  type Faq, type InsertFaq,
  users, products, reviews, adminUsers, goldRates, adminAuditLogs, testimonials, bestSellers, filters, orders, faqs
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, and, gte, lte, desc, sql, asc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createAdminUser(user: { username: string; email: string; password: string }): Promise<User>;
  
  getProducts(filters?: {
    category?: string;
    metalType?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
    search?: string;
  }): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  getReviewsByProductId(productId: string): Promise<Review[]>;
  getReviewById(id: string): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  deleteReview(id: string): Promise<boolean>;
  updateReviewApproval(id: string, isApproved: boolean): Promise<Review | undefined>;
  
  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  createAdmin(admin: InsertAdminUser): Promise<AdminUser>;
  
  getLatestGoldRate(): Promise<GoldRate | undefined>;
  createGoldRate(rate: InsertGoldRate): Promise<GoldRate>;
  getGoldRateHistory(): Promise<GoldRate[]>;
  
  getAllReviews(options?: { page?: number; limit?: number; productId?: string; search?: string }): Promise<{ reviews: (Review & { productName: string; productImage: string })[], total: number }>;
  updateReviewVisibility(id: string, isApproved: boolean): Promise<Review | undefined>;
  
  createAuditLog(log: InsertAdminAuditLog): Promise<AdminAuditLog>;
  getAuditLogs(): Promise<AdminAuditLog[]>;
  
  // Testimonials
  getTestimonials(options?: { adminView?: boolean }): Promise<Testimonial[]>;
  getTestimonialById(id: string): Promise<Testimonial | undefined>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  updateTestimonial(id: string, testimonial: Partial<InsertTestimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: string): Promise<boolean>;
  
  // Best Sellers
  getBestSellers(): Promise<(BestSeller & { product: Product })[]>;
  getBestSellerById(id: string): Promise<BestSeller | undefined>;
  createBestSeller(bestSeller: InsertBestSeller): Promise<BestSeller>;
  updateBestSeller(id: string, bestSeller: Partial<InsertBestSeller>): Promise<BestSeller | undefined>;
  deleteBestSeller(id: string): Promise<boolean>;
  
  // Filters
  getFilters(options?: { type?: string; activeOnly?: boolean }): Promise<Filter[]>;
  getFilterById(id: string): Promise<Filter | undefined>;
  createFilter(filter: InsertFilter): Promise<Filter>;
  updateFilter(id: string, filter: Partial<InsertFilter>): Promise<Filter | undefined>;
  deleteFilter(id: string): Promise<boolean>;
  
  // Related Products
  getRelatedProducts(productId: string, limit?: number): Promise<Product[]>;

  // Orders
  getOrdersByUserId(userId: string): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updateOrderPaymentStatus(id: string, paymentStatus: string): Promise<Order | undefined>;
  confirmOrder(id: string): Promise<Order | undefined>;
  rejectOrder(id: string): Promise<Order | undefined>;
  getAllOrders(): Promise<Order[]>;

  // FAQs
  getFaqs(visible?: boolean): Promise<Faq[]>;
  getFaqById(id: string): Promise<Faq | undefined>;
  createFaq(faq: InsertFaq): Promise<Faq>;
  updateFaq(id: string, faq: Partial<InsertFaq>): Promise<Faq | undefined>;
  deleteFaq(id: string): Promise<boolean>;
  updateFaqOrder(faqIds: string[]): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createAdminUser(insertUser: { username: string; email: string; password: string }): Promise<User> {
    const [user] = await db.insert(users).values({
      ...insertUser,
      isAdmin: true,
    }).returning();
    return user;
  }

  async getProducts(filters?: {
    category?: string;
    metalType?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
    search?: string;
  }): Promise<Product[]> {
    let selectQuery = db.select().from(products);
    
    const conditions = [];
    
    if (filters?.category) {
      conditions.push(eq(products.category, filters.category));
    }
    if (filters?.metalType) {
      conditions.push(eq(products.metalType, filters.metalType));
    }
    if (filters?.minPrice !== undefined) {
      conditions.push(gte(products.price, filters.minPrice));
    }
    if (filters?.maxPrice !== undefined) {
      conditions.push(lte(products.price, filters.maxPrice));
    }
    if (filters?.featured !== undefined) {
      conditions.push(eq(products.isFeatured, filters.featured));
    }
    if (filters?.search) {
      conditions.push(ilike(products.name, `%${filters.search}%`));
    }
    
    if (conditions.length > 0) {
      // @ts-ignore
      selectQuery = selectQuery.where(and(...conditions)) as any;
    }
    
    return await selectQuery.orderBy(desc(products.createdAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    try {
      const [created] = await db.insert(products).values(product as any).returning();
      return created;
    } catch (error) {
      console.error("Database error in createProduct:", error);
      throw error;
    }
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    try {
      const updateData = { ...product, updatedAt: new Date() };
      const [updated] = await db
        .update(products)
        .set(updateData as any)
        .where(eq(products.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updateProduct:", error);
      throw error;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async getReviewsByProductId(productId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewById(id: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async deleteReview(id: string): Promise<boolean> {
    const result = await db.delete(reviews).where(eq(reviews.id, id)).returning();
    return result.length > 0;
  }

  async updateReviewApproval(id: string, isApproved: boolean): Promise<Review | undefined> {
    const [updated] = await db
      .update(reviews)
      .set({ isApproved })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async createAdmin(admin: InsertAdminUser): Promise<AdminUser> {
    const [created] = await db.insert(adminUsers).values(admin).returning();
    return created;
  }

  async getLatestGoldRate(): Promise<GoldRate | undefined> {
    const [rate] = await db.select().from(goldRates).orderBy(desc(goldRates.createdAt)).limit(1);
    return rate;
  }

  async createGoldRate(rate: InsertGoldRate): Promise<GoldRate> {
    const [created] = await db.insert(goldRates).values(rate).returning();
    return created;
  }

  async getGoldRateHistory(): Promise<GoldRate[]> {
    return await db.select().from(goldRates).orderBy(desc(goldRates.createdAt)).limit(30);
  }

  async getAllReviews(options?: { page?: number; limit?: number; productId?: string; search?: string }): Promise<{ reviews: (Review & { productName: string; productImage: string })[], total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const offset = (page - 1) * limit;

    const allProducts = await db.select().from(products);
    const productMap = new Map(allProducts.map(p => {
      const img = p.images && p.images.length > 0 ? p.images[0] : "";
      return [p.id, { name: p.name, image: img }];
    }));

    let conditions = [];
    if (options?.productId) {
      conditions.push(eq(reviews.productId, options.productId));
    }
    if (options?.search) {
      conditions.push(ilike(reviews.name, `%${options.search}%`));
    }

    let selectQuery = db.select().from(reviews);
    if (conditions.length > 0) {
      // @ts-ignore - drizzle-orm type mismatch in and(...) with conditions
      selectQuery = selectQuery.where(and(...conditions)) as any;
    }

    const allReviews = await selectQuery.orderBy(desc(reviews.createdAt));
    const total = allReviews.length;
    const paginatedReviews = allReviews.slice(offset, offset + limit);

    const enrichedReviews = paginatedReviews.map(r => ({
      ...r,
      productName: productMap.get(r.productId)?.name || 'Unknown Product',
      productImage: productMap.get(r.productId)?.image || ''
    }));

    return { reviews: enrichedReviews, total };
  }

  async updateReviewVisibility(id: string, isApproved: boolean): Promise<Review | undefined> {
    const [updated] = await db
      .update(reviews)
      .set({ isApproved })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  async createAuditLog(log: InsertAdminAuditLog): Promise<AdminAuditLog> {
    const [created] = await db.insert(adminAuditLogs).values(log).returning();
    return created;
  }

  async getAuditLogs(): Promise<AdminAuditLog[]> {
    return await db.select().from(adminAuditLogs).orderBy(desc(adminAuditLogs.createdAt)).limit(100);
  }

  // Testimonials
  async getTestimonials(options?: { adminView?: boolean }): Promise<Testimonial[]> {
    if (options?.adminView) {
      return await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
    }
    return await db.select().from(testimonials).where(eq(testimonials.visible, true)).orderBy(desc(testimonials.createdAt));
  }

  async getTestimonialById(id: string): Promise<Testimonial | undefined> {
    const [testimonial] = await db.select().from(testimonials).where(eq(testimonials.id, id));
    return testimonial;
  }

  async createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial> {
    const [created] = await db.insert(testimonials).values(testimonial).returning();
    return created;
  }

  async updateTestimonial(id: string, testimonial: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    const [updated] = await db.update(testimonials).set(testimonial).where(eq(testimonials.id, id)).returning();
    return updated;
  }

  async deleteTestimonial(id: string): Promise<boolean> {
    const result = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
    return result.length > 0;
  }

  // Best Sellers
  async getBestSellers(): Promise<(BestSeller & { product: Product })[]> {
    const allBestSellers = await db.select().from(bestSellers).where(eq(bestSellers.active, true)).orderBy(asc(bestSellers.position));
    const allProducts = await db.select().from(products);
    const productMap = new Map(allProducts.map(p => [p.id, p]));
    
    return allBestSellers
      .filter(bs => productMap.has(bs.productId))
      .map(bs => ({
        ...bs,
        product: productMap.get(bs.productId)!
      }));
  }

  async getBestSellerById(id: string): Promise<BestSeller | undefined> {
    const [bestSeller] = await db.select().from(bestSellers).where(eq(bestSellers.id, id));
    return bestSeller;
  }

  async createBestSeller(bestSeller: InsertBestSeller): Promise<BestSeller> {
    const [created] = await db.insert(bestSellers).values(bestSeller).returning();
    return created;
  }

  async updateBestSeller(id: string, bestSeller: Partial<InsertBestSeller>): Promise<BestSeller | undefined> {
    const [updated] = await db.update(bestSellers).set(bestSeller).where(eq(bestSellers.id, id)).returning();
    return updated;
  }

  async deleteBestSeller(id: string): Promise<boolean> {
    const result = await db.delete(bestSellers).where(eq(bestSellers.id, id)).returning();
    return result.length > 0;
  }

  // Filters
  async getFilters(options?: { type?: string; activeOnly?: boolean }): Promise<Filter[]> {
    const conditions = [];
    if (options?.type) {
      conditions.push(eq(filters.type, options.type));
    }
    if (options?.activeOnly) {
      conditions.push(eq(filters.active, true));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(filters).where(and(...conditions)).orderBy(asc(filters.position));
    }
    return await db.select().from(filters).orderBy(asc(filters.type), asc(filters.position));
  }

  async getFilterById(id: string): Promise<Filter | undefined> {
    const [filter] = await db.select().from(filters).where(eq(filters.id, id));
    return filter;
  }

  async createFilter(filter: InsertFilter): Promise<Filter> {
    const [created] = await db.insert(filters).values(filter).returning();
    return created;
  }

  async updateFilter(id: string, filter: Partial<InsertFilter>): Promise<Filter | undefined> {
    const [updated] = await db.update(filters).set(filter).where(eq(filters.id, id)).returning();
    return updated;
  }

  async deleteFilter(id: string): Promise<boolean> {
    const result = await db.delete(filters).where(eq(filters.id, id)).returning();
    return result.length > 0;
  }

  // Related Products
  async getRelatedProducts(productId: string, limit: number = 4): Promise<Product[]> {
    const product = await this.getProductById(productId);
    if (!product) return [];

    const allProducts = await db.select().from(products).where(
      sql`${products.id} != ${productId}`
    );

    // Score products by relevance
    const scoredProducts = allProducts.map(p => {
      let score = 0;
      if (p.category === product.category) score += 3;
      if (p.purity === product.purity) score += 2;
      if (p.metalType === product.metalType) score += 1;
      // Check for matching tags
      const productTags = product.tags || [];
      const pTags = p.tags || [];
      const matchingTags = productTags.filter(t => pTags.includes(t)).length;
      score += matchingTags;
      return { product: p, score };
    });

    // Sort by score descending, then by featured, then by newest
    scoredProducts.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.product.isFeatured !== a.product.isFeatured) return b.product.isFeatured ? 1 : -1;
      return new Date(b.product.createdAt).getTime() - new Date(a.product.createdAt).getTime();
    });

    return scoredProducts.slice(0, limit).map(sp => sp.product);
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(orderData: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values({
      ...orderData,
      products: orderData.products as any,
      paymentDetails: orderData.paymentDetails as any
    }).returning();
    return created;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: status })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async updateOrderPaymentStatus(id: string, paymentStatus: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ paymentStatus })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async confirmOrder(id: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: "Confirmed", paymentStatus: "Paid" })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async rejectOrder(id: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: "Rejected" })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  // FAQs
  async getFaqs(visible?: boolean): Promise<Faq[]> {
    if (visible === true) {
      return await db.select().from(faqs).where(eq(faqs.visible, true)).orderBy(asc(faqs.displayOrder));
    }
    return await db.select().from(faqs).orderBy(asc(faqs.displayOrder));
  }

  async getFaqById(id: string): Promise<Faq | undefined> {
    const [faq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return faq;
  }

  async createFaq(faq: InsertFaq): Promise<Faq> {
    const [created] = await db.insert(faqs).values(faq).returning();
    return created;
  }

  async updateFaq(id: string, faq: Partial<InsertFaq>): Promise<Faq | undefined> {
    const [updated] = await db.update(faqs).set(faq).where(eq(faqs.id, id)).returning();
    return updated;
  }

  async deleteFaq(id: string): Promise<boolean> {
    const result = await db.delete(faqs).where(eq(faqs.id, id)).returning();
    return result.length > 0;
  }

  async updateFaqOrder(faqIds: string[]): Promise<void> {
    for (let i = 0; i < faqIds.length; i++) {
      await db.update(faqs).set({ displayOrder: i }).where(eq(faqs.id, faqIds[i]));
    }
  }
}

export const storage = new DatabaseStorage();
