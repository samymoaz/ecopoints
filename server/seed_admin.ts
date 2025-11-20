import "dotenv/config";
import bcrypt from 'bcrypt';
import { db } from './db/client';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'john@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123';
const SALT = 10;s

async function seed() {
  const existing = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL));
  if (existing.length) {
    console.log('Admin already exists:', ADMIN_EMAIL);
    return;
  }
  const hash = await bcrypt.hash(ADMIN_PASSWORD, SALT);
  const res = await db.insert(users).values({
    email: ADMIN_EMAIL,
    password: hash,
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    language: 'en',
    points: 9999
  }).returning();
  console.log('Created admin:', res[0]);
}

seed().catch(e=>{ console.error(e); process.exit(1); });
