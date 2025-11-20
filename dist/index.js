// server/index.ts
import "dotenv/config";
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
import { sql } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  varchar,
  integer,
  decimal,
  text
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default("user"),
  // admin, worker, user
  language: varchar("language", { length: 5 }).notNull().default("en"),
  // en, ar
  points: integer("points").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var usersRelations = relations(users, ({ many }) => ({
  requests: many(requests),
  basketItems: many(basketItems),
  assignedRequests: many(requests, { relationName: "assignedWorker" })
}));
var materials = pgTable("materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type", { length: 100 }).notNull().unique(),
  imageUrl: varchar("image_url"),
  description: text("description"),
  pointsPerKg: decimal("points_per_kg", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var materialsRelations = relations(materials, ({ many }) => ({
  requests: many(requests)
}));
var requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  materialId: varchar("material_id").notNull().references(() => materials.id),
  weight: decimal("weight", { precision: 10, scale: 2 }).notNull(),
  address: text("address").notNull(),
  imageUrl: varchar("image_url"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  // pending, in_progress, completed
  assignedWorkerId: varchar("assigned_worker_id").references(() => users.id),
  pointsAwarded: integer("points_awarded").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var requestsRelations = relations(requests, ({ one }) => ({
  user: one(users, {
    fields: [requests.userId],
    references: [users.id]
  }),
  material: one(materials, {
    fields: [requests.materialId],
    references: [materials.id]
  }),
  assignedWorker: one(users, {
    fields: [requests.assignedWorkerId],
    references: [users.id],
    relationName: "assignedWorker"
  })
}));
var storeItems = pgTable("store_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemName: varchar("item_name", { length: 200 }).notNull(),
  imageUrl: varchar("image_url"),
  description: text("description"),
  price: integer("price").notNull(),
  // price in eco-points
  category: varchar("category", { length: 100 }),
  stock: integer("stock").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var storeItemsRelations = relations(storeItems, ({ many }) => ({
  basketItems: many(basketItems)
}));
var basketItems = pgTable("basket_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  storeItemId: varchar("store_item_id").notNull().references(() => storeItems.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow()
});
var basketItemsRelations = relations(basketItems, ({ one }) => ({
  user: one(users, {
    fields: [basketItems.userId],
    references: [users.id]
  }),
  storeItem: one(storeItems, {
    fields: [basketItems.storeItemId],
    references: [storeItems.id]
  })
}));
var insertMaterialSchema = createInsertSchema(materials).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  pointsAwarded: true
});
var insertStoreItemSchema = createInsertSchema(storeItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertBasketItemSchema = createInsertSchema(basketItems).omit({
  id: true,
  createdAt: true
});

// server/db/client.ts
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
var sql2 = neon(process.env.DATABASE_URL || "");
var db = drizzle(sql2);

// server/storage.ts
import { eq, and, sql as sql3, desc } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  async updateUserRole(userId, role) {
    const [user] = await db.update(users).set({ role, updatedAt: /* @__PURE__ */ new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }
  async updateUserLanguage(userId, language) {
    const [user] = await db.update(users).set({ language, updatedAt: /* @__PURE__ */ new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }
  async getAllUsers() {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }
  // Material operations
  async getAllMaterials() {
    return await db.select().from(materials).orderBy(materials.type);
  }
  async getMaterial(id) {
    const [material] = await db.select().from(materials).where(eq(materials.id, id));
    return material;
  }
  async createMaterial(materialData) {
    const [material] = await db.insert(materials).values(materialData).returning();
    return material;
  }
  async updateMaterial(id, materialData) {
    const [material] = await db.update(materials).set({ ...materialData, updatedAt: /* @__PURE__ */ new Date() }).where(eq(materials.id, id)).returning();
    return material;
  }
  async deleteMaterial(id) {
    await db.delete(materials).where(eq(materials.id, id));
  }
  // Request operations
  async getAllRequests() {
    return await db.select().from(requests).orderBy(desc(requests.createdAt));
  }
  async getRequest(id) {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request;
  }
  async getUserRequests(userId) {
    return await db.select().from(requests).where(eq(requests.userId, userId)).orderBy(desc(requests.createdAt));
  }
  async getWorkerRequests() {
    return await db.select().from(requests).orderBy(desc(requests.createdAt));
  }
  async createRequest(requestData) {
    const [request] = await db.insert(requests).values({ ...requestData, status: "pending" }).returning();
    return request;
  }
  async updateRequestStatus(id, status, workerId) {
    const updates = { status, updatedAt: /* @__PURE__ */ new Date() };
    if (workerId && status === "in_progress") {
      updates.assignedWorkerId = workerId;
    }
    const [request] = await db.update(requests).set(updates).where(eq(requests.id, id)).returning();
    return request;
  }
  async completeRequest(id, workerId) {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    if (!request) return void 0;
    const [material] = await db.select().from(materials).where(eq(materials.id, request.materialId));
    if (!material) return void 0;
    const pointsAwarded = Math.floor(
      parseFloat(request.weight) * parseFloat(material.pointsPerKg)
    );
    const [updatedRequest] = await db.update(requests).set({
      status: "completed",
      assignedWorkerId: workerId,
      pointsAwarded,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(requests.id, id)).returning();
    await db.update(users).set({
      points: sql3`${users.points} + ${pointsAwarded}`,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, request.userId));
    return updatedRequest;
  }
  // Store operations
  async getAllStoreItems() {
    return await db.select().from(storeItems).orderBy(storeItems.itemName);
  }
  async getStoreItem(id) {
    const [item] = await db.select().from(storeItems).where(eq(storeItems.id, id));
    return item;
  }
  async createStoreItem(itemData) {
    const [item] = await db.insert(storeItems).values(itemData).returning();
    return item;
  }
  async updateStoreItem(id, itemData) {
    const [item] = await db.update(storeItems).set({ ...itemData, updatedAt: /* @__PURE__ */ new Date() }).where(eq(storeItems.id, id)).returning();
    return item;
  }
  async deleteStoreItem(id) {
    await db.delete(storeItems).where(eq(storeItems.id, id));
  }
  // Basket operations
  async getUserBasket(userId) {
    return await db.select().from(basketItems).where(eq(basketItems.userId, userId)).orderBy(desc(basketItems.createdAt));
  }
  async addToBasket(itemData) {
    const [existingItem] = await db.select().from(basketItems).where(
      and(
        eq(basketItems.userId, itemData.userId),
        eq(basketItems.storeItemId, itemData.storeItemId)
      )
    );
    if (existingItem) {
      const [updated] = await db.update(basketItems).set({ quantity: existingItem.quantity + itemData.quantity }).where(eq(basketItems.id, existingItem.id)).returning();
      return updated;
    }
    const [newItem] = await db.insert(basketItems).values(itemData).returning();
    return newItem;
  }
  async removeFromBasket(id) {
    await db.delete(basketItems).where(eq(basketItems.id, id));
  }
  async updateBasketItemQuantity(id, quantity) {
    const [item] = await db.update(basketItems).set({ quantity }).where(eq(basketItems.id, id)).returning();
    return item;
  }
  async clearBasket(userId) {
    await db.delete(basketItems).where(eq(basketItems.userId, userId));
  }
  // Stats operations
  async getAdminStats() {
    const [userCount] = await db.select({ count: sql3`count(*)::int` }).from(users);
    const [requestCount] = await db.select({ count: sql3`count(*)::int` }).from(requests);
    const [pointsSum] = await db.select({ sum: sql3`COALESCE(sum(${users.points}), 0)::int` }).from(users);
    return {
      totalUsers: userCount?.count || 0,
      totalRequests: requestCount?.count || 0,
      totalPointsDistributed: pointsSum?.sum || 0
    };
  }
  async getWorkerStats(workerId) {
    const [taskCount] = await db.select({ count: sql3`count(*)::int` }).from(requests).where(
      and(
        eq(requests.assignedWorkerId, workerId),
        eq(requests.status, "completed")
      )
    );
    const [pointsSum] = await db.select({ sum: sql3`COALESCE(sum(${requests.pointsAwarded}), 0)::int` }).from(requests).where(
      and(
        eq(requests.assignedWorkerId, workerId),
        eq(requests.status, "completed")
      )
    );
    return {
      completedTasks: taskCount?.count || 0,
      pointsDistributed: pointsSum?.sum || 0
    };
  }
};
var storage = new DatabaseStorage();

// server/auth.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { eq as eq2 } from "drizzle-orm";
var JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
var SALT_ROUNDS = 10;
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}
async function register(req, res) {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const existingUser = await db.select().from(users).where(eq2(users.email, email)).limit(1);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "User already exists (Use Login)" });
    }
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await db.insert(users).values({
      email,
      password: hashedPassword,
      firstName: firstName || "",
      lastName: lastName || "",
      role: "user",
      language: "en",
      points: 0
    }).returning();
    if (!newUser[0]) {
      return res.status(500).json({ message: "Failed to create user" });
    }
    const token = jwt.sign(
      {
        id: newUser[0].id,
        email: newUser[0].email,
        firstName: newUser[0].firstName,
        lastName: newUser[0].lastName,
        role: newUser[0].role
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: {
        id: newUser[0].id,
        email: newUser[0].email,
        firstName: newUser[0].firstName,
        lastName: newUser[0].lastName,
        role: newUser[0].role,
        points: newUser[0].points
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
}
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const foundUsers = await db.select().from(users).where(eq2(users.email, email)).limit(1);
    if (foundUsers.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const user = foundUsers[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        points: user.points
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
}
async function getCurrentUser(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const foundUsers = await db.select().from(users).where(eq2(users.id, req.user.id)).limit(1);
    if (foundUsers.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = foundUsers[0];
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      points: user.points
    };
    res.json(userWithoutPassword);
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
}
function logout(req, res) {
  res.json({ message: "Logged out successfully" });
}

// server/routes.ts
async function registerRoutes(app2) {
  app2.post("/api/auth/login", login);
  app2.post("/api/auth/register", register);
  app2.get("/api/auth/user", authenticateToken, getCurrentUser);
  app2.post("/api/auth/logout", logout);
  app2.get("/api/materials", async (req, res) => {
    try {
      const allMaterials = await storage.getAllMaterials();
      res.json(allMaterials);
    } catch (error) {
      console.error("Error fetching materials:", error);
      res.status(500).json({ message: "Failed to fetch materials" });
    }
  });
  app2.post("/api/admin/materials", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { type, pointsPerKg, description } = req.body;
      const material = await storage.createMaterial({
        type,
        pointsPerKg,
        description
      });
      res.json(material);
    } catch (error) {
      console.error("Error creating material:", error);
      res.status(500).json({ message: "Failed to create material" });
    }
  });
  app2.get("/api/requests/my", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userRequests = await storage.getUserRequests(req.user.id);
      const requestsWithDetails = await Promise.all(
        userRequests.map(async (request) => {
          const material = await storage.getMaterial(request.materialId);
          return { ...request, material };
        })
      );
      res.json(requestsWithDetails);
    } catch (error) {
      console.error("Error fetching user requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });
  app2.post("/api/requests", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { materialId, weight, address, imageUrl } = req.body;
      const request = await storage.createRequest({
        userId: req.user.id,
        materialId,
        weight,
        address,
        imageUrl,
        status: "pending"
      });
      res.json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Failed to create request" });
    }
  });
  app2.get("/api/worker/requests", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "worker") {
        return res.status(403).json({ message: "Worker access required" });
      }
      const allRequests = await storage.getWorkerRequests();
      const requestsWithDetails = await Promise.all(
        allRequests.map(async (request) => {
          const [material, user] = await Promise.all([
            storage.getMaterial(request.materialId),
            storage.getUser(request.userId)
          ]);
          return { ...request, material, user };
        })
      );
      res.json(requestsWithDetails);
    } catch (error) {
      console.error("Error fetching worker requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });
  app2.patch("/api/worker/requests/:id", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "worker") {
        return res.status(403).json({ message: "Worker access required" });
      }
      const { id } = req.params;
      const { status } = req.body;
      let updatedRequest;
      if (status === "completed") {
        updatedRequest = await storage.completeRequest(id, req.user.id);
      } else {
        updatedRequest = await storage.updateRequestStatus(id, status, req.user.id);
      }
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating request:", error);
      res.status(500).json({ message: "Failed to update request" });
    }
  });
  app2.get("/api/worker/stats", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "worker") {
        return res.status(403).json({ message: "Worker access required" });
      }
      const stats = await storage.getWorkerStats(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching worker stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
  app2.get("/api/store/items", async (req, res) => {
    try {
      const items = await storage.getAllStoreItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching store items:", error);
      res.status(500).json({ message: "Failed to fetch store items" });
    }
  });
  app2.post("/api/admin/store-items", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { itemName, price, description, category, stock } = req.body;
      const item = await storage.createStoreItem({
        itemName,
        price: parseInt(price),
        description,
        category,
        stock: parseInt(stock)
      });
      res.json(item);
    } catch (error) {
      console.error("Error creating store item:", error);
      res.status(500).json({ message: "Failed to create store item" });
    }
  });
  app2.get("/api/basket", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const basket = await storage.getUserBasket(req.user.id);
      const basketWithItems = await Promise.all(
        basket.map(async (item) => {
          const storeItem = await storage.getStoreItem(item.storeItemId);
          return { ...item, storeItem };
        })
      );
      res.json(basketWithItems);
    } catch (error) {
      console.error("Error fetching basket:", error);
      res.status(500).json({ message: "Failed to fetch basket" });
    }
  });
  app2.post("/api/basket", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { storeItemId, quantity } = req.body;
      const item = await storage.addToBasket({
        userId: req.user.id,
        storeItemId,
        quantity: quantity || 1
      });
      res.json(item);
    } catch (error) {
      console.error("Error adding to basket:", error);
      res.status(500).json({ message: "Failed to add to basket" });
    }
  });
  app2.delete("/api/basket/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.removeFromBasket(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from basket:", error);
      res.status(500).json({ message: "Failed to remove from basket" });
    }
  });
  app2.get("/api/admin/users", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  app2.patch("/api/admin/users/:id/role", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { id } = req.params;
      const { role } = req.body;
      const user = await storage.updateUserRole(id, role);
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });
  app2.get("/api/admin/stats", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
  app2.get("/api/admin/requests", authenticateToken, async (req, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const allRequests = await storage.getAllRequests();
      const requestsWithDetails = await Promise.all(
        allRequests.map(async (request) => {
          const [material, user] = await Promise.all([
            storage.getMaterial(request.materialId),
            storage.getUser(request.userId)
          ]);
          return { ...request, material, user };
        })
      );
      res.json(requestsWithDetails);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
var vite_config_default = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  server.listen(process.env.PORT || 5e3, "127.0.0.1", () => {
    log(`Server running at http://127.0.0.1:${process.env.PORT || 5e3}`);
  });
})();
