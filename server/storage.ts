import {
  users,
  materials,
  requests,
  storeItems,
  basketItems,
  type User,
  type UpsertUser,
  type Material,
  type InsertMaterial,
  type Request,
  type InsertRequest,
  type StoreItem,
  type InsertStoreItem,
  type BasketItem,
  type InsertBasketItem,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRole(userId: string, role: string): Promise<User | undefined>;
  updateUserLanguage(userId: string, language: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  // Material operations
  getAllMaterials(): Promise<Material[]>;
  getMaterial(id: string): Promise<Material | undefined>;
  createMaterial(material: InsertMaterial): Promise<Material>;
  updateMaterial(id: string, material: Partial<InsertMaterial>): Promise<Material | undefined>;
  deleteMaterial(id: string): Promise<void>;

  // Request operations
  getAllRequests(): Promise<Request[]>;
  getRequest(id: string): Promise<Request | undefined>;
  getUserRequests(userId: string): Promise<Request[]>;
  getWorkerRequests(): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequestStatus(
    id: string,
    status: string,
    workerId?: string
  ): Promise<Request | undefined>;
  completeRequest(id: string, workerId: string): Promise<Request | undefined>;

  // Store operations
  getAllStoreItems(): Promise<StoreItem[]>;
  getStoreItem(id: string): Promise<StoreItem | undefined>;
  createStoreItem(item: InsertStoreItem): Promise<StoreItem>;
  updateStoreItem(id: string, item: Partial<InsertStoreItem>): Promise<StoreItem | undefined>;
  deleteStoreItem(id: string): Promise<void>;

  // Basket operations
  getUserBasket(userId: string): Promise<BasketItem[]>;
  addToBasket(item: InsertBasketItem): Promise<BasketItem>;
  removeFromBasket(id: string): Promise<void>;
  updateBasketItemQuantity(id: string, quantity: number): Promise<BasketItem | undefined>;
  clearBasket(userId: string): Promise<void>;

  // Stats operations
  getAdminStats(): Promise<{
    totalUsers: number;
    totalRequests: number;
    totalPointsDistributed: number;
  }>;
  getWorkerStats(workerId: string): Promise<{
    completedTasks: number;
    pointsDistributed: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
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

  async updateUserRole(userId: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserLanguage(userId: string, language: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ language, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Material operations
  async getAllMaterials(): Promise<Material[]> {
    return await db.select().from(materials).orderBy(materials.type);
  }

  async getMaterial(id: string): Promise<Material | undefined> {
    const [material] = await db.select().from(materials).where(eq(materials.id, id));
    return material;
  }

  async createMaterial(materialData: InsertMaterial): Promise<Material> {
    const [material] = await db
      .insert(materials)
      .values(materialData)
      .returning();
    return material;
  }

  async updateMaterial(id: string, materialData: Partial<InsertMaterial>): Promise<Material | undefined> {
    const [material] = await db
      .update(materials)
      .set({ ...materialData, updatedAt: new Date() })
      .where(eq(materials.id, id))
      .returning();
    return material;
  }

  async deleteMaterial(id: string): Promise<void> {
    await db.delete(materials).where(eq(materials.id, id));
  }

  // Request operations
  async getAllRequests(): Promise<Request[]> {
    return await db.select().from(requests).orderBy(desc(requests.createdAt));
  }

  async getRequest(id: string): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request;
  }

  async getUserRequests(userId: string): Promise<Request[]> {
    return await db
      .select()
      .from(requests)
      .where(eq(requests.userId, userId))
      .orderBy(desc(requests.createdAt));
  }

  async getWorkerRequests(): Promise<Request[]> {
    return await db
      .select()
      .from(requests)
      .orderBy(desc(requests.createdAt));
  }

  async createRequest(requestData: InsertRequest): Promise<Request> {
    const [request] = await db
      .insert(requests)
      .values({ ...requestData, status: 'pending' })
      .returning();
    return request;
  }

  async updateRequestStatus(
    id: string,
    status: string,
    workerId?: string
  ): Promise<Request | undefined> {
    const updates: any = { status, updatedAt: new Date() };
    if (workerId && status === 'in_progress') {
      updates.assignedWorkerId = workerId;
    }

    const [request] = await db
      .update(requests)
      .set(updates)
      .where(eq(requests.id, id))
      .returning();
    return request;
  }

  async completeRequest(id: string, workerId: string): Promise<Request | undefined> {
    // Get request with material info to calculate points
    const [request] = await db
      .select()
      .from(requests)
      .where(eq(requests.id, id));

    if (!request) return undefined;

    const [material] = await db
      .select()
      .from(materials)
      .where(eq(materials.id, request.materialId));

    if (!material) return undefined;

    // Calculate points
    const pointsAwarded = Math.floor(
      parseFloat(request.weight) * parseFloat(material.pointsPerKg)
    );

    // Update request status and points
    const [updatedRequest] = await db
      .update(requests)
      .set({
        status: 'completed',
        assignedWorkerId: workerId,
        pointsAwarded,
        updatedAt: new Date(),
      })
      .where(eq(requests.id, id))
      .returning();

    // Award points to user
    await db
      .update(users)
      .set({
        points: sql`${users.points} + ${pointsAwarded}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, request.userId));

    return updatedRequest;
  }

  // Store operations
  async getAllStoreItems(): Promise<StoreItem[]> {
    return await db.select().from(storeItems).orderBy(storeItems.itemName);
  }

  async getStoreItem(id: string): Promise<StoreItem | undefined> {
    const [item] = await db.select().from(storeItems).where(eq(storeItems.id, id));
    return item;
  }

  async createStoreItem(itemData: InsertStoreItem): Promise<StoreItem> {
    const [item] = await db
      .insert(storeItems)
      .values(itemData)
      .returning();
    return item;
  }

  async updateStoreItem(id: string, itemData: Partial<InsertStoreItem>): Promise<StoreItem | undefined> {
    const [item] = await db
      .update(storeItems)
      .set({ ...itemData, updatedAt: new Date() })
      .where(eq(storeItems.id, id))
      .returning();
    return item;
  }

  async deleteStoreItem(id: string): Promise<void> {
    await db.delete(storeItems).where(eq(storeItems.id, id));
  }

  // Basket operations
  async getUserBasket(userId: string): Promise<BasketItem[]> {
    return await db
      .select()
      .from(basketItems)
      .where(eq(basketItems.userId, userId))
      .orderBy(desc(basketItems.createdAt));
  }

  async addToBasket(itemData: InsertBasketItem): Promise<BasketItem> {
    // Check if item already in basket
    const [existingItem] = await db
      .select()
      .from(basketItems)
      .where(
        and(
          eq(basketItems.userId, itemData.userId),
          eq(basketItems.storeItemId, itemData.storeItemId)
        )
      );

    if (existingItem) {
      // Update quantity
      const [updated] = await db
        .update(basketItems)
        .set({ quantity: existingItem.quantity + itemData.quantity })
        .where(eq(basketItems.id, existingItem.id))
        .returning();
      return updated;
    }

    // Add new item
    const [newItem] = await db
      .insert(basketItems)
      .values(itemData)
      .returning();
    return newItem;
  }

  async removeFromBasket(id: string): Promise<void> {
    await db.delete(basketItems).where(eq(basketItems.id, id));
  }

  async updateBasketItemQuantity(id: string, quantity: number): Promise<BasketItem | undefined> {
    const [item] = await db
      .update(basketItems)
      .set({ quantity })
      .where(eq(basketItems.id, id))
      .returning();
    return item;
  }

  async clearBasket(userId: string): Promise<void> {
    await db.delete(basketItems).where(eq(basketItems.userId, userId));
  }

  // Stats operations
  async getAdminStats(): Promise<{
    totalUsers: number;
    totalRequests: number;
    totalPointsDistributed: number;
  }> {
    const [userCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users);

    const [requestCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(requests);

    const [pointsSum] = await db
      .select({ sum: sql<number>`COALESCE(sum(${users.points}), 0)::int` })
      .from(users);

    return {
      totalUsers: userCount?.count || 0,
      totalRequests: requestCount?.count || 0,
      totalPointsDistributed: pointsSum?.sum || 0,
    };
  }

  async getWorkerStats(workerId: string): Promise<{
    completedTasks: number;
    pointsDistributed: number;
  }> {
    const [taskCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(requests)
      .where(
        and(
          eq(requests.assignedWorkerId, workerId),
          eq(requests.status, 'completed')
        )
      );

    const [pointsSum] = await db
      .select({ sum: sql<number>`COALESCE(sum(${requests.pointsAwarded}), 0)::int` })
      .from(requests)
      .where(
        and(
          eq(requests.assignedWorkerId, workerId),
          eq(requests.status, 'completed')
        )
      );

    return {
      completedTasks: taskCount?.count || 0,
      pointsDistributed: pointsSum?.sum || 0,
    };
  }
}

export const storage = new DatabaseStorage();
