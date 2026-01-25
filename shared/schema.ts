import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  amount: integer("amount").notNull(), // Stored in cents
  reason: text("reason").notNull(),
  date: timestamp("date").notNull(),
  type: text("type").notNull(), // 'income' | 'expense'
  isCollection: boolean("is_collection").default(false),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ 
  id: true 
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
