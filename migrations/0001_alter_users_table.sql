-- Add missing columns to users table
ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "password" varchar NOT NULL DEFAULT '';

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "first_name" varchar;

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "last_name" varchar;

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "profile_image_url" varchar;

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "language" varchar(5) DEFAULT 'en';

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "points" integer DEFAULT 0;

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "created_at" timestamp DEFAULT now();

ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "updated_at" timestamp DEFAULT now();
