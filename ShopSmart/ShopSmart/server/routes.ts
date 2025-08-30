import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateShoppingResponse, generateProductSearch } from "./gemini";
import {
  insertChatMessageSchema,
  insertCartItemSchema,
  updateBudgetSchema,
  updateApiConfigSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Seed some initial products if database is empty
  await seedProducts();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Budget routes
  app.patch('/api/budget', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { budget } = updateBudgetSchema.parse(req.body);
      
      const user = await storage.updateUserBudget(userId, budget);
      res.json(user);
    } catch (error) {
      console.error("Error updating budget:", error);
      res.status(400).json({ message: error instanceof z.ZodError ? error.errors : "Failed to update budget" });
    }
  });

  app.patch('/api/api-config', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { apiProvider, apiKey } = updateApiConfigSchema.parse(req.body);
      
      const user = await storage.updateUserApiConfig(userId, apiProvider, apiKey);
      res.json(user);
    } catch (error) {
      console.error("Error updating API config:", error);
      res.status(400).json({ message: error instanceof z.ZodError ? error.errors : "Failed to update API config" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const { category, featured } = req.query;
      
      let products;
      if (featured === 'true') {
        products = await storage.getFeaturedProducts();
      } else if (category) {
        products = await storage.getProductsByCategory(category as string);
      } else {
        products = await storage.getAllProducts();
      }
      
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Chat routes
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getChatMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message } = insertChatMessageSchema.parse({
        ...req.body,
        userId,
        isUser: true,
      });

      // Save user message
      await storage.createChatMessage({
        userId,
        message,
        isUser: true,
      });

      // Get user data for budget context
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get available products for context
      const products = await storage.getAllProducts();
      
      // Generate AI response
      const aiResponse = await generateShoppingResponse(
        message,
        parseFloat(user.budget || "0"),
        parseFloat(user.spentAmount || "0"),
        products
      );

      // Save AI response
      const aiMessage = await storage.createChatMessage({
        userId,
        message: aiResponse.message,
        isUser: false,
        productRecommendations: aiResponse.recommendations || null,
      });

      res.json({
        userMessage: message,
        aiResponse: aiMessage,
      });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(400).json({ 
        message: error instanceof z.ZodError ? error.errors : "Failed to process message" 
      });
    }
  });

  app.delete('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearChatHistory(userId);
      res.json({ message: "Chat history cleared" });
    } catch (error) {
      console.error("Error clearing chat history:", error);
      res.status(500).json({ message: "Failed to clear chat history" });
    }
  });

  // Cart routes
  app.get('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getCartItems(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItem = insertCartItemSchema.parse({
        ...req.body,
        userId,
      });

      // Validate budget before adding
      const user = await storage.getUser(userId);
      const product = await storage.getProduct(cartItem.productId);
      
      if (!user || !product) {
        return res.status(404).json({ message: "User or product not found" });
      }

      const remainingBudget = parseFloat(user.budget || "0") - parseFloat(user.spentAmount || "0");
      const itemTotal = parseFloat(product.price) * (cartItem.quantity || 1);

      if (itemTotal > remainingBudget) {
        return res.status(400).json({ 
          message: "This item exceeds your remaining budget",
          remainingBudget,
          itemTotal,
        });
      }

      const item = await storage.addToCart(cartItem);
      res.json(item);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(400).json({ 
        message: error instanceof z.ZodError ? error.errors : "Failed to add to cart" 
      });
    }
  });

  app.patch('/api/cart/:productId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId } = req.params;
      const { quantity } = req.body;

      await storage.updateCartItemQuantity(userId, productId, quantity);
      res.json({ message: "Cart item updated" });
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete('/api/cart/:productId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId } = req.params;

      await storage.removeFromCart(userId, productId);
      res.json({ message: "Item removed from cart" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearCart(userId);
      res.json({ message: "Cart cleared" });
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function seedProducts() {
  try {
    const existingProducts = await storage.getAllProducts();
    if (existingProducts.length > 0) return;

    const sampleProducts = [
      {
        name: "OnePlus Nord 3",
        description: "8GB RAM, 128GB Storage, 50MP Camera",
        price: "24999.00",
        originalPrice: "29999.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400",
        featured: true,
      },
      {
        name: "Sony WH-1000XM4",
        description: "Wireless Noise Cancelling Headphones",
        price: "19999.00",
        originalPrice: "24999.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        featured: true,
      },
      {
        name: "Apple Watch SE",
        description: "GPS, 40mm Case, Health Monitoring",
        price: "22900.00",
        originalPrice: "26900.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        featured: true,
      },
      {
        name: "iPad Air",
        description: "64GB, WiFi Model, 10.9-inch Display",
        price: "24900.00",
        originalPrice: "28900.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
        featured: true,
      },
      {
        name: "Dell XPS 13",
        description: "Intel i5, 8GB RAM, 256GB SSD",
        price: "48999.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
      },
      {
        name: "HP Pavilion 15",
        description: "AMD Ryzen 5, 8GB RAM, 512GB SSD",
        price: "45499.00",
        category: "electronics",
        imageUrl: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400",
      },
      {
        name: "Nike Air Max",
        description: "Running Shoes, Size 8-12 Available",
        price: "8999.00",
        originalPrice: "12999.00",
        category: "fashion",
        imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
      },
      {
        name: "Levi's Denim Jacket",
        description: "Classic Blue Denim, All Sizes",
        price: "3999.00",
        originalPrice: "5999.00",
        category: "fashion",
        imageUrl: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5d?w=400",
      },
    ];

    for (const product of sampleProducts) {
      await storage.createProduct(product);
    }

    console.log("Sample products seeded successfully");
  } catch (error) {
    console.error("Error seeding products:", error);
  }
}
