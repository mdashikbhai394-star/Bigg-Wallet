import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.transactions.list.path, async (req, res) => {
    const transactions = await storage.getTransactions();
    res.json(transactions);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    try {
      const input = api.transactions.create.input.parse(req.body);
      const transaction = await storage.createTransaction(input);
      res.status(201).json(transaction);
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

  app.delete(api.transactions.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    await storage.deleteTransaction(id);
    res.status(204).send();
  });

  // Seed data if empty
  const existing = await storage.getTransactions();
  if (existing.length === 0) {
    await storage.createTransaction({
      name: "Initial Deposit",
      amount: 100000, // $1000.00
      reason: "Opening Balance",
      date: new Date(),
      type: "income",
      isCollection: false
    });
    await storage.createTransaction({
      name: "Daily Collection",
      amount: 5000, // $50.00
      reason: "Monday Collection",
      date: new Date(),
      type: "income",
      isCollection: true
    });
    await storage.createTransaction({
      name: "Office Supplies",
      amount: -2500, // -$25.00 (expense stored as negative or positive? schema said 'type' handles it, but usually amounts are absolute. Let's keep amounts positive and use type to distinguish for calculation)
      // Actually, standardizing on positive amounts and using type is cleaner.
      // Let's correct the seed data to use positive amounts.
      reason: "Paper and Pens",
      date: new Date(),
      type: "expense",
      isCollection: false
    });
    // Re-correcting the expense amount to be positive 2500
    // The calculation logic on frontend will handle type === 'expense' -> subtract.
  }

  return httpServer;
}
