import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, jsonb, bigint } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  metalType: text("metal_type").notNull(),
  purity: text("purity").notNull(),
  weight: text("weight"),
  baseTitle: text("baseTitle"),
  variants: jsonb("variants").$type<Array<{
    weight: string;
    title: string;
    price: number;
    mrp: number;
    sku: string;
    stock: string;
    description: string;
    images: string[];
  }>>().default([]),
  price: bigint("price", { mode: "number" }).notNull(),
  originalPrice: bigint("original_price", { mode: "number" }),
  currency: text("currency").notNull().default("INR"),
  images: text("images").array().notNull().default(sql`'{}'::text[]`),
  gallery: text("gallery").array().default(sql`'{}'::text[]`),
  videos: text("videos").array().default(sql`'{}'::text[]`),
  stockStatus: text("stock_status").notNull().default("In Stock"),
  shortDescription: text("short_description"),
  description: text("description").notNull(),
  specifications: jsonb("specifications").$type<Record<string, string>>(),
  shippingInfo: text("shipping_info"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  tags: text("tags").array().default(sql`'{}'::text[]`),
  festivalOffer: text("festival_offer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  comment: text("comment").notNull(),
  isApproved: boolean("is_approved").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
  isApproved: true,
});

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
});

export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;

export const goldRates = pgTable("gold_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  gold24kPer10g: integer("gold_24k_per_10g").notNull(),
  gold22kPer10g: integer("gold_22k_per_10g").notNull(),
  silverPer1kg: integer("silver_per_1kg").notNull(),
  currency: text("currency").notNull().default("INR"),
  source: text("source"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGoldRateSchema = createInsertSchema(goldRates).omit({
  id: true,
  createdAt: true,
});

export type InsertGoldRate = z.infer<typeof insertGoldRateSchema>;
export type GoldRate = typeof goldRates.$inferSelect;

export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: varchar("target_id"),
  details: jsonb("details").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdminAuditLogSchema = createInsertSchema(adminAuditLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertAdminAuditLog = z.infer<typeof insertAdminAuditLogSchema>;
export type AdminAuditLog = typeof adminAuditLogs.$inferSelect;

export const testimonials = pgTable("testimonials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  city: text("city"),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  avatar: text("avatar"),
  type: text("type").notNull().default("text"),
  productId: varchar("product_id").references(() => products.id, { onDelete: "set null" }),
  featured: boolean("featured").notNull().default(false),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  createdAt: true,
});

export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonials.$inferSelect;

export const bestSellers = pgTable("best_sellers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBestSellerSchema = createInsertSchema(bestSellers).omit({
  id: true,
  createdAt: true,
});

export type InsertBestSeller = z.infer<typeof insertBestSellerSchema>;
export type BestSeller = typeof bestSellers.$inferSelect;

export const filters = pgTable("filters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  value: text("value").notNull(),
  label: text("label").notNull(),
  position: integer("position").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFilterSchema = createInsertSchema(filters).omit({
  id: true,
  createdAt: true,
});

export type InsertFilter = z.infer<typeof insertFilterSchema>;
export type Filter = typeof filters.$inferSelect;

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  products: jsonb("products").$type<Array<{ productId: string; productName: string; productImage: string; price: number; quantity: number }>>().notNull(),
  shippingAddress: jsonb("shipping_address").$type<{
    fullName: string;
    phoneNumber: string;
    email: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  }>(),
  subtotal: bigint("subtotal", { mode: "number" }).notNull(),
  tax: bigint("tax", { mode: "number" }).notNull(),
  total: bigint("total", { mode: "number" }).notNull(),
  paymentMethod: text("payment_method").notNull().default("Online"),
  paymentDetails: jsonb("payment_details").$type<{
    method: string;
    cardType?: string;
    bankName?: string;
    wallet?: string;
    vpa?: string;
  }>(),
  paymentStatus: text("payment_status").notNull().default("Pending"),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  razorpaySignature: text("razorpay_signature"),
  orderStatus: text("order_status").notNull().default("Pending Admin Approval"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export const faqs = pgTable("faqs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFaqSchema = createInsertSchema(faqs).omit({
  id: true,
  createdAt: true,
});

export type InsertFaq = z.infer<typeof insertFaqSchema>;
export type Faq = typeof faqs.$inferSelect;
