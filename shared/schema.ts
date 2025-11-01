import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  integer,
  decimal,
  boolean,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Users table (extended for marketplace)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  role: varchar("role").notNull().default("user"), // user, admin
  trustScore: integer("trust_score").notNull().default(0),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  listings: many(listings),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "receiver" }),
  reports: many(reports),
}));

// Categories table with hierarchical structure
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id"),
  name: jsonb("name").notNull().$type<{ en: string; fa: string }>(), // Multi-language support
  slug: varchar("slug").notNull().unique(),
  icon: varchar("icon"), // Icon name from lucide-react
  attributesSchema: jsonb("attributes_schema").$type<
    Array<{
      key: string;
      label: { en: string; fa: string };
      type: "text" | "number" | "select" | "boolean";
      options?: string[];
      required?: boolean;
    }>
  >(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "categoryTree",
  }),
  children: many(categories, { relationName: "categoryTree" }),
  listings: many(listings),
}));

// Listings table
export const listings = pgTable("listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  categoryId: varchar("category_id")
    .notNull()
    .references(() => categories.id),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 250 }).notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  isNegotiable: boolean("is_negotiable").notNull().default(false),
  attributes: jsonb("attributes").$type<Record<string, any>>(), // Dynamic attributes based on category
  location: jsonb("location").$type<{
    city: string;
    state?: string;
    country: string;
    lat?: number;
    lng?: number;
  }>(),
  status: varchar("status").notNull().default("draft"), // draft, published, pending_review, archived, sold
  boostLevel: integer("boost_level").notNull().default(0),
  viewsCount: integer("views_count").notNull().default(0),
  contactsCount: integer("contacts_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  publishedAt: timestamp("published_at"),
});

export const listingsRelations = relations(listings, ({ one, many }) => ({
  user: one(users, {
    fields: [listings.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [listings.categoryId],
    references: [categories.id],
  }),
  images: many(listingImages),
  threads: many(threads),
  boosts: many(boosts),
  reports: many(reports),
}));

// Listing Images table
export const listingImages = pgTable("listing_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listingId: varchar("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  url: varchar("url", { length: 500 }).notNull(),
  order: integer("order").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  blurhash: varchar("blurhash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const listingImagesRelations = relations(listingImages, ({ one }) => ({
  listing: one(listings, {
    fields: [listingImages.listingId],
    references: [listings.id],
  }),
}));

// Chat Threads table
export const threads = pgTable("threads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listingId: varchar("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  buyerId: varchar("buyer_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sellerId: varchar("seller_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const threadsRelations = relations(threads, ({ one, many }) => ({
  listing: one(listings, {
    fields: [threads.listingId],
    references: [listings.id],
  }),
  buyer: one(users, {
    fields: [threads.buyerId],
    references: [users.id],
    relationName: "buyerThreads",
  }),
  seller: one(users, {
    fields: [threads.sellerId],
    references: [users.id],
    relationName: "sellerThreads",
  }),
  messages: many(messages),
}));

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id")
    .notNull()
    .references(() => threads.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  thread: one(threads, {
    fields: [messages.threadId],
    references: [threads.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: "receiver",
  }),
}));

// Boosts table for promoted listings
export const boosts = pgTable("boosts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listingId: varchar("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // featured, urgent, top_ad
  level: integer("level").notNull().default(1), // 1-5 boost intensity
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const boostsRelations = relations(boosts, ({ one }) => ({
  listing: one(listings, {
    fields: [boosts.listingId],
    references: [listings.id],
  }),
}));

// Reports table for content moderation
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listingId: varchar("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  reporterId: varchar("reporter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reason: varchar("reason").notNull(), // spam, fraud, inappropriate, other
  description: text("description"),
  status: varchar("status").notNull().default("pending"), // pending, reviewed, actioned
  createdAt: timestamp("created_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
});

export const reportsRelations = relations(reports, ({ one }) => ({
  listing: one(listings, {
    fields: [reports.listingId],
    references: [listings.id],
  }),
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
  }),
  reviewer: one(users, {
    fields: [reports.reviewedBy],
    references: [users.id],
    relationName: "reviewerReports",
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

export const insertListingSchema = createInsertSchema(listings)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
    userId: true,
    viewsCount: true,
    contactsCount: true,
  })
  .extend({
    title: z.string().min(3).max(200),
    description: z.string().min(10).max(5000),
    price: z.string().regex(/^\d+(\.\d{1,2})?$/),
  });

export const insertListingImageSchema = createInsertSchema(listingImages).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  senderId: true,
  readAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  reporterId: true,
  status: true,
  reviewedAt: true,
  reviewedBy: true,
});

// TypeScript types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Listing = typeof listings.$inferSelect;
export type InsertListing = z.infer<typeof insertListingSchema>;
export type ListingImage = typeof listingImages.$inferSelect;
export type InsertListingImage = z.infer<typeof insertListingImageSchema>;
export type Thread = typeof threads.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Boost = typeof boosts.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Extended types for API responses
export type ListingWithDetails = Listing & {
  user: Pick<User, "id" | "firstName" | "lastName" | "profileImageUrl" | "trustScore" | "isVerified">;
  category: Category;
  images: ListingImage[];
  _count?: {
    images: number;
  };
};

export type ThreadWithDetails = Thread & {
  listing: Pick<Listing, "id" | "title" | "price" | "status"> & {
    images: ListingImage[];
  };
  buyer: Pick<User, "id" | "firstName" | "lastName" | "profileImageUrl">;
  seller: Pick<User, "id" | "firstName" | "lastName" | "profileImageUrl">;
  messages: Message[];
  unreadCount?: number;
};
