import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  decimal,
  text,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Sessions table removed - using JWT instead

// User storage table - extended for EcoPoints with role and language
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default('user'), // admin, worker, user
  language: varchar("language", { length: 5 }).notNull().default('en'), // en, ar
  points: integer("points").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  requests: many(requests),
  basketItems: many(basketItems),
  assignedRequests: many(requests, { relationName: "assignedWorker" }),
}));

// Materials table - types of recyclable materials
export const materials = pgTable("materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type", { length: 100 }).notNull().unique(),
  imageUrl: varchar("image_url"),
  description: text("description"),
  pointsPerKg: decimal("points_per_kg", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const materialsRelations = relations(materials, ({ many }) => ({
  requests: many(requests),
}));

// Requests table - recycling collection requests
export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  materialId: varchar("material_id").notNull().references(() => materials.id),
  weight: decimal("weight", { precision: 10, scale: 2 }).notNull(),
  address: text("address").notNull(),
  imageUrl: varchar("image_url"),
  status: varchar("status", { length: 20 }).notNull().default('pending'), // pending, in_progress, completed
  assignedWorkerId: varchar("assigned_worker_id").references(() => users.id),
  pointsAwarded: integer("points_awarded").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const requestsRelations = relations(requests, ({ one }) => ({
  user: one(users, {
    fields: [requests.userId],
    references: [users.id],
  }),
  material: one(materials, {
    fields: [requests.materialId],
    references: [materials.id],
  }),
  assignedWorker: one(users, {
    fields: [requests.assignedWorkerId],
    references: [users.id],
    relationName: "assignedWorker",
  }),
}));

// Store items table - eco products in the store
export const storeItems = pgTable("store_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemName: varchar("item_name", { length: 200 }).notNull(),
  imageUrl: varchar("image_url"),
  description: text("description"),
  price: integer("price").notNull(), // price in eco-points
  category: varchar("category", { length: 100 }),
  stock: integer("stock").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const storeItemsRelations = relations(storeItems, ({ many }) => ({
  basketItems: many(basketItems),
}));

// Basket items table - user's basket for browsing
export const basketItems = pgTable("basket_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  storeItemId: varchar("store_item_id").notNull().references(() => storeItems.id, { onDelete: 'cascade' }),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const basketItemsRelations = relations(basketItems, ({ one }) => ({
  user: one(users, {
    fields: [basketItems.userId],
    references: [users.id],
  }),
  storeItem: one(storeItems, {
    fields: [basketItems.storeItemId],
    references: [storeItems.id],
  }),
}));

// Zod schemas for validation
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertMaterialSchema = createInsertSchema(materials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;
export type Material = typeof materials.$inferSelect;

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  pointsAwarded: true,
});
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;

export const insertStoreItemSchema = createInsertSchema(storeItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertStoreItem = z.infer<typeof insertStoreItemSchema>;
export type StoreItem = typeof storeItems.$inferSelect;

export const insertBasketItemSchema = createInsertSchema(basketItems).omit({
  id: true,
  createdAt: true,
});
export type InsertBasketItem = z.infer<typeof insertBasketItemSchema>;
export type BasketItem = typeof basketItems.$inferSelect;
