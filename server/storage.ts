import {
  users,
  categories,
  listings,
  listingImages,
  threads,
  messages,
  boosts,
  reports,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Listing,
  type InsertListing,
  type ListingImage,
  type InsertListingImage,
  type Thread,
  type Message,
  type InsertMessage,
  type Report,
  type InsertReport,
  type ListingWithDetails,
  type ThreadWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, sql, like, gte, lte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserById(id: string): Promise<User | undefined>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Listing operations
  getListings(filters: {
    status?: string;
    userId?: string;
    categoryId?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    limit?: number;
    offset?: number;
  }): Promise<ListingWithDetails[]>;
  getListing(id: string): Promise<ListingWithDetails | undefined>;
  createListing(listing: InsertListing, userId: string): Promise<Listing>;
  updateListing(id: string, listing: Partial<InsertListing>): Promise<Listing | undefined>;
  deleteListing(id: string): Promise<boolean>;
  incrementListingViews(id: string): Promise<void>;
  
  // Listing Image operations
  createListingImages(images: InsertListingImage[]): Promise<ListingImage[]>;
  getListingImages(listingId: string): Promise<ListingImage[]>;
  
  // Thread operations
  getThreads(userId: string): Promise<ThreadWithDetails[]>;
  getThread(id: string): Promise<ThreadWithDetails | undefined>;
  createThread(listingId: string, buyerId: string, sellerId: string): Promise<Thread>;
  findThread(listingId: string, buyerId: string, sellerId: string): Promise<Thread | undefined>;
  
  // Message operations
  getMessages(threadId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(threadId: string, userId: string): Promise<void>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getReports(status?: string): Promise<Report[]>;
  
  // Admin operations
  getPendingListings(): Promise<ListingWithDetails[]>;
  approveListing(id: string): Promise<Listing | undefined>;
  rejectListing(id: string): Promise<Listing | undefined>;
  getAdminStats(): Promise<{
    totalListings: number;
    activeUsers: number;
    pendingListings: number;
    reportsCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.getUser(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(categories.order);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Listing operations
  async getListings(filters: {
    status?: string;
    userId?: string;
    categoryId?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    limit?: number;
    offset?: number;
  }): Promise<ListingWithDetails[]> {
    const conditions = [];
    
    if (filters.status) {
      conditions.push(eq(listings.status, filters.status));
    }
    if (filters.userId) {
      conditions.push(eq(listings.userId, filters.userId));
    }
    if (filters.categoryId) {
      conditions.push(eq(listings.categoryId, filters.categoryId));
    }
    if (filters.search) {
      conditions.push(
        or(
          like(listings.title, `%${filters.search}%`),
          like(listings.description, `%${filters.search}%`)
        )
      );
    }
    if (filters.minPrice) {
      conditions.push(gte(listings.price, filters.minPrice));
    }
    if (filters.maxPrice) {
      conditions.push(lte(listings.price, filters.maxPrice));
    }

    const query = db
      .select({
        listing: listings,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          trustScore: users.trustScore,
          isVerified: users.isVerified,
        },
        category: categories,
      })
      .from(listings)
      .leftJoin(users, eq(listings.userId, users.id))
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(listings.createdAt))
      .limit(filters.limit || 50)
      .offset(filters.offset || 0);

    const results = await query;

    // Fetch images for each listing
    const listingsWithDetails: ListingWithDetails[] = [];
    for (const result of results) {
      const images = await this.getListingImages(result.listing.id);
      listingsWithDetails.push({
        ...result.listing,
        user: result.user as any,
        category: result.category as Category,
        images,
      });
    }

    return listingsWithDetails;
  }

  async getListing(id: string): Promise<ListingWithDetails | undefined> {
    const [result] = await db
      .select({
        listing: listings,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          trustScore: users.trustScore,
          isVerified: users.isVerified,
        },
        category: categories,
      })
      .from(listings)
      .leftJoin(users, eq(listings.userId, users.id))
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .where(eq(listings.id, id));

    if (!result) return undefined;

    const images = await this.getListingImages(id);

    return {
      ...result.listing,
      user: result.user as any,
      category: result.category as Category,
      images,
    };
  }

  async createListing(listing: InsertListing, userId: string): Promise<Listing> {
    const [newListing] = await db
      .insert(listings)
      .values({ ...listing, userId })
      .returning();
    return newListing;
  }

  async updateListing(id: string, listing: Partial<InsertListing>): Promise<Listing | undefined> {
    const [updated] = await db
      .update(listings)
      .set({ ...listing, updatedAt: new Date() })
      .where(eq(listings.id, id))
      .returning();
    return updated;
  }

  async deleteListing(id: string): Promise<boolean> {
    const result = await db.delete(listings).where(eq(listings.id, id));
    return true;
  }

  async incrementListingViews(id: string): Promise<void> {
    await db
      .update(listings)
      .set({ viewsCount: sql`${listings.viewsCount} + 1` })
      .where(eq(listings.id, id));
  }

  // Listing Image operations
  async createListingImages(images: InsertListingImage[]): Promise<ListingImage[]> {
    if (images.length === 0) return [];
    const newImages = await db.insert(listingImages).values(images).returning();
    return newImages;
  }

  async getListingImages(listingId: string): Promise<ListingImage[]> {
    return db
      .select()
      .from(listingImages)
      .where(eq(listingImages.listingId, listingId))
      .orderBy(listingImages.order);
  }

  // Thread operations
  async getThreads(userId: string): Promise<ThreadWithDetails[]> {
    const userThreads = await db
      .select()
      .from(threads)
      .where(or(eq(threads.buyerId, userId), eq(threads.sellerId, userId)))
      .orderBy(desc(threads.lastMessageAt));

    const threadsWithDetails: ThreadWithDetails[] = [];
    for (const thread of userThreads) {
      const [buyer] = await db.select().from(users).where(eq(users.id, thread.buyerId));
      const [seller] = await db.select().from(users).where(eq(users.id, thread.sellerId));
      const [listing] = await db.select().from(listings).where(eq(listings.id, thread.listingId));
      const images = await this.getListingImages(thread.listingId);
      const threadMessages = await this.getMessages(thread.id);

      threadsWithDetails.push({
        ...thread,
        buyer: {
          id: buyer.id,
          firstName: buyer.firstName,
          lastName: buyer.lastName,
          profileImageUrl: buyer.profileImageUrl,
        },
        seller: {
          id: seller.id,
          firstName: seller.firstName,
          lastName: seller.lastName,
          profileImageUrl: seller.profileImageUrl,
        },
        listing: {
          id: listing.id,
          title: listing.title,
          price: listing.price,
          status: listing.status,
          images,
        },
        messages: threadMessages,
      });
    }

    return threadsWithDetails;
  }

  async getThread(id: string): Promise<ThreadWithDetails | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    if (!thread) return undefined;

    const [buyer] = await db.select().from(users).where(eq(users.id, thread.buyerId));
    const [seller] = await db.select().from(users).where(eq(users.id, thread.sellerId));
    const [listing] = await db.select().from(listings).where(eq(listings.id, thread.listingId));
    const images = await this.getListingImages(thread.listingId);
    const threadMessages = await this.getMessages(thread.id);

    return {
      ...thread,
      buyer: {
        id: buyer.id,
        firstName: buyer.firstName,
        lastName: buyer.lastName,
        profileImageUrl: buyer.profileImageUrl,
      },
      seller: {
        id: seller.id,
        firstName: seller.firstName,
        lastName: seller.lastName,
        profileImageUrl: seller.profileImageUrl,
      },
      listing: {
        id: listing.id,
        title: listing.title,
        price: listing.price,
        status: listing.status,
        images,
      },
      messages: threadMessages,
    };
  }

  async createThread(listingId: string, buyerId: string, sellerId: string): Promise<Thread> {
    const [thread] = await db
      .insert(threads)
      .values({ listingId, buyerId, sellerId, lastMessageAt: new Date() })
      .returning();
    return thread;
  }

  async findThread(listingId: string, buyerId: string, sellerId: string): Promise<Thread | undefined> {
    const [thread] = await db
      .select()
      .from(threads)
      .where(
        and(
          eq(threads.listingId, listingId),
          eq(threads.buyerId, buyerId),
          eq(threads.sellerId, sellerId)
        )
      );
    return thread;
  }

  // Message operations
  async getMessages(threadId: string): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.threadId, threadId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    
    // Update thread's lastMessageAt
    await db
      .update(threads)
      .set({ lastMessageAt: new Date() })
      .where(eq(threads.id, message.threadId));

    return newMessage;
  }

  async markMessagesAsRead(threadId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(messages.threadId, threadId),
          eq(messages.receiverId, userId),
          sql`${messages.readAt} IS NULL`
        )
      );
  }

  // Report operations
  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(status?: string): Promise<Report[]> {
    if (status) {
      return db.select().from(reports).where(eq(reports.status, status));
    }
    return db.select().from(reports);
  }

  // Admin operations
  async getPendingListings(): Promise<ListingWithDetails[]> {
    return this.getListings({ status: "pending_review", limit: 100 });
  }

  async approveListing(id: string): Promise<Listing | undefined> {
    return this.updateListing(id, { status: "published", publishedAt: new Date() });
  }

  async rejectListing(id: string): Promise<Listing | undefined> {
    return this.updateListing(id, { status: "archived" });
  }

  async getAdminStats(): Promise<{
    totalListings: number;
    activeUsers: number;
    pendingListings: number;
    reportsCount: number;
  }> {
    const [totalListingsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(listings);
    
    const [activeUsersResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);
    
    const [pendingListingsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(listings)
      .where(eq(listings.status, "pending_review"));
    
    const [reportsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(reports)
      .where(eq(reports.status, "pending"));

    return {
      totalListings: Number(totalListingsResult.count),
      activeUsers: Number(activeUsersResult.count),
      pendingListings: Number(pendingListingsResult.count),
      reportsCount: Number(reportsResult.count),
    };
  }
}

export const storage = new DatabaseStorage();
