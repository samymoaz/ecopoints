EcoPoints — Roles + Offers update
==================================

This copy has been modified to add:
 - roles: admin | worker | client (Drizzle enum)
 - DB schema: users, offers (server/db/schema.ts)
 - Auth middleware (server/middleware/auth.ts)
 - Routes:
    - server/routes/auth.ts  (register/login)
    - server/routes/client.ts (create offer)
    - server/routes/worker.ts (worker offers)
    - server/routes/admin.ts (list users, assign offer)
 - DB client: server/db/client.ts (Drizzle + Neon)
 - Seed script: server/seed_admin.ts (creates admin user from ENV)
 - Frontend example pages: client/src/pages/* (Register, Login, CreateOffer, WorkerDashboard)

ENV variables to set (for Neon):
 - DATABASE_URL (Neon connection string)
 - JWT_SECRET
 - ADMIN_EMAIL (optional)
 - ADMIN_PASSWORD (optional)

Commands:
 - npm install
 - npm run db:push    # applies Drizzle schema to DB
 - npx ts-node server/seed_admin.ts   # creates admin
 - npm run dev

Notes:
 - I avoided removing or overwriting your existing code: files were added/created where needed.
 - If your project already had server files, routes are appended to server/index.ts if possible.
 - Review server/index.ts to ensure route mounting is correct.

