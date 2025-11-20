import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, login, register, getCurrentUser, logout, type AuthRequest } from "./auth";
import { db } from "./db";
import { materials, requests, users, basketItems, storeItems } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function registerRoutes(app: Express): Promise<Server> {
  // ==================== AUTH ROUTES ====================
  app.post('/api/auth/login', login);
  app.post('/api/auth/register', register);
  app.get('/api/auth/user', authenticateToken, getCurrentUser);
  app.post('/api/auth/logout', logout);

  // ==================== MATERIAL ROUTES ====================
  // Get all materials (public)
  app.get('/api/materials', async (req, res) => {
    try {
      const allMaterials = await storage.getAllMaterials();
      res.json(allMaterials);
    } catch (error) {
      console.error("Error fetching materials:", error);
      res.status(500).json({ message: "Failed to fetch materials" });
    }
  });

  // Create material (admin only)
  app.post('/api/admin/materials', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      const { type, pointsPerKg, description } = req.body;
      const material = await storage.createMaterial({
        type,
        pointsPerKg,
        description,
      });
      res.json(material);
    } catch (error) {
      console.error("Error creating material:", error);
      res.status(500).json({ message: "Failed to create material" });
    }
  });

  // ==================== REQUEST ROUTES ====================
  // Get user's own requests
  app.get('/api/requests/my', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      const userRequests = await storage.getUserRequests(req.user.id);
      
      // Fetch related data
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

  // Create a new request (authenticated users)
  app.post('/api/requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      const { materialId, weight, address, imageUrl } = req.body;

      const request = await storage.createRequest({
        userId: req.user.id,
        materialId,
        weight,
        address,
        imageUrl,
        status: 'pending',
      });

      res.json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  // Get all requests for workers
  app.get('/api/worker/requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'worker') {
        return res.status(403).json({ message: 'Worker access required' });
      }
      const allRequests = await storage.getWorkerRequests();
      
      // Fetch related data
      const requestsWithDetails = await Promise.all(
        allRequests.map(async (request) => {
          const [material, user] = await Promise.all([
            storage.getMaterial(request.materialId),
            storage.getUser(request.userId),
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

  // Update request status (workers)
  app.patch('/api/worker/requests/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'worker') {
        return res.status(403).json({ message: 'Worker access required' });
      }
      const { id } = req.params;
      const { status } = req.body;

      let updatedRequest;
      
      if (status === 'completed') {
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

  // Worker stats
  app.get('/api/worker/stats', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'worker') {
        return res.status(403).json({ message: 'Worker access required' });
      }
      const stats = await storage.getWorkerStats(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching worker stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // ==================== STORE ROUTES ====================
  // Get all store items (public)
  app.get('/api/store/items', async (req, res) => {
    try {
      const items = await storage.getAllStoreItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching store items:", error);
      res.status(500).json({ message: "Failed to fetch store items" });
    }
  });

  // Create store item (admin only)
  app.post('/api/admin/store-items', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      const { itemName, price, description, category, stock } = req.body;
      const item = await storage.createStoreItem({
        itemName,
        price: parseInt(price),
        description,
        category,
        stock: parseInt(stock),
      });
      res.json(item);
    } catch (error) {
      console.error("Error creating store item:", error);
      res.status(500).json({ message: "Failed to create store item" });
    }
  });

  // ==================== BASKET ROUTES ====================
  // Get user's basket
  app.get('/api/basket', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      const basket = await storage.getUserBasket(req.user.id);
      
      // Fetch store items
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

  // Add to basket
  app.post('/api/basket', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      const { storeItemId, quantity } = req.body;
      
      const item = await storage.addToBasket({
        userId: req.user.id,
        storeItemId,
        quantity: quantity || 1,
      });
      
      res.json(item);
    } catch (error) {
      console.error("Error adding to basket:", error);
      res.status(500).json({ message: "Failed to add to basket" });
    }
  });

  // Remove from basket
  app.delete('/api/basket/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      await storage.removeFromBasket(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from basket:", error);
      res.status(500).json({ message: "Failed to remove from basket" });
    }
  });

  // ==================== ADMIN ROUTES ====================
  // Get all users (admin only)
  app.get('/api/admin/users', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Update user role (admin only)
  app.patch('/api/admin/users/:id/role', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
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

  // Admin stats
  app.get('/api/admin/stats', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get all requests (admin only)
  app.get('/api/admin/requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      const allRequests = await storage.getAllRequests();
      
      // Fetch related data
      const requestsWithDetails = await Promise.all(
        allRequests.map(async (request) => {
          const [material, user] = await Promise.all([
            storage.getMaterial(request.materialId),
            storage.getUser(request.userId),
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

  const httpServer = createServer(app);
  return httpServer;
}
