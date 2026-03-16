import { pgTable, serial, integer, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { complaintsTable } from "./complaints";

export const complaintUpdatesTable = pgTable("complaint_updates", {
  id: serial("id").primaryKey(),
  complaintId: integer("complaint_id").notNull().references(() => complaintsTable.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).notNull(),
  note: text("note"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertComplaintUpdateSchema = createInsertSchema(complaintUpdatesTable).omit({ id: true, updatedAt: true });
export type InsertComplaintUpdate = z.infer<typeof insertComplaintUpdateSchema>;
export type ComplaintUpdate = typeof complaintUpdatesTable.$inferSelect;
