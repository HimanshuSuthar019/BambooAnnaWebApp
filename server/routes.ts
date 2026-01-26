import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.post(api.messages.create.path, async (req, res) => {
    try {
      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data function
  const seedDatabase = async () => {
    const existingProducts = await storage.getProducts();
    if (existingProducts.length === 0) {
      const productsToSeed = [
        {
          name: "Bamboo Toothbrush",
          description: "Eco-friendly, biodegradable bamboo handle with soft bristles.",
          price: "5.99",
          imageUrl: "https://images.unsplash.com/photo-1607613009820-a29f7bb6dcaf?auto=format&fit=crop&q=80&w=800"
        },
        {
          name: "Bamboo Cutting Board",
          description: "Durable and naturally antimicrobial cutting surface for your kitchen.",
          price: "24.99",
          imageUrl: "https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?auto=format&fit=crop&q=80&w=800"
        },
        {
          name: "Bamboo Cutlery Set",
          description: "Reusable utensil set perfect for travel and lunches.",
          price: "12.99",
          imageUrl: "https://images.unsplash.com/photo-1584346133934-a3afd2a30c4c?auto=format&fit=crop&q=80&w=800"
        },
        {
          name: "Bamboo Sunglasses",
          description: "Stylish and lightweight sunglasses with polarized lenses.",
          price: "45.00",
          imageUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=800"
        },
        {
          name: "Bamboo Water Bottle",
          description: "Insulated stainless steel bottle with a bamboo exterior.",
          price: "19.99",
          imageUrl: "https://images.unsplash.com/photo-1602143407151-11115cd4e69b?auto=format&fit=crop&q=80&w=800"
        },
        {
          name: "Bamboo Plant Stand",
          description: "Modern minimalist plant stand to showcase your greenery.",
          price: "34.50",
          imageUrl: "https://images.unsplash.com/photo-1606509036506-69430c5112e5?auto=format&fit=crop&q=80&w=800"
        }
      ];

      for (const product of productsToSeed) {
        await storage.createProduct(product);
      }
      console.log("Database seeded with products");
    }
  };

  // Run seed
  seedDatabase();

  return httpServer;
}
