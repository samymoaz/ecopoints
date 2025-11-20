import { pgTable, serial, text, timestamp, varchar, pgEnum, integer } from 'drizzle-orm/pg-core';

export const roles = pgEnum('user_role', ['admin', 'worker', 'client']);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: roles('role').default('client').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

export const offers = pgTable('offers', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  amount: integer('amount').notNull().default(0),
  client_id: integer('client_id').references(() => users.id),
  worker_id: integer('worker_id').references(() => users.id).default(null),
  status: varchar('status', {length: 32}).default('pending').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});
