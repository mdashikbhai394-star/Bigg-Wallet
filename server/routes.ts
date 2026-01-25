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
      name: "Ramesh Kumar",
      amount: 1000000,
      reason: "Opening Balance",
      date: new Date(),
      type: "income",
      isCollection: false
    });
    await storage.createTransaction({
      name: "Suresh Patel",
      amount: 50000,
      reason: "Monday Collection",
      date: new Date(),
      type: "income",
      isCollection: true
    });
    await storage.createTransaction({
      name: "Office Expense",
      amount: 25000,
      reason: "Stationery",
      date: new Date(),
      type: "expense",
      isCollection: false
    });
    await storage.createTransaction({
      name: "Priya Sharma",
      amount: 75000,
      reason: "Loan Repayment",
      date: new Date(),
      type: "income",
      isCollection: false
    });
  }

  return httpServer;
}
