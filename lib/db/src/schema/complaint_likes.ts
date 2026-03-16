import { pgTable, serial, integer, timestamp, unique } from "drizzle-orm/pg-core";
import { complaintsTable } from "./complaints";
import { usersTable } from "./users";

export const complaintLikesTable = pgTable("complaint_likes", {
  id: serial("id").primaryKey(),
  complaintId: integer("complaint_id").notNull().references(() => complaintsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  uniqueLike: unique().on(table.complaintId, table.userId),
}));

export type ComplaintLike = typeof complaintLikesTable.$inferSelect;
