import { Router, IRouter } from "express";
import { db, complaintsTable, usersTable, complaintLikesTable, commentsTable, complaintUpdatesTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { authMiddleware, adminMiddleware, AuthRequest } from "../middleware/auth.js";

const router: IRouter = Router();

async function formatComplaint(complaint: typeof complaintsTable.$inferSelect, userId?: number) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, complaint.userId)).limit(1);
  const [likesResult] = await db.select({ count: count() }).from(complaintLikesTable).where(eq(complaintLikesTable.complaintId, complaint.id));
  const [commentsResult] = await db.select({ count: count() }).from(commentsTable).where(eq(commentsTable.complaintId, complaint.id));
  return {
    id: complaint.id,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    location: complaint.location,
    imageUrl: complaint.imageUrl,
    status: complaint.status,
    userId: complaint.userId,
    userName: user?.name || "Unknown",
    userAvatar: user?.avatarUrl || null,
    likesCount: likesResult.count,
    commentsCount: commentsResult.count,
    isLiked: false,
    createdAt: complaint.createdAt.toISOString(),
    updatedAt: complaint.updatedAt.toISOString(),
  };
}

router.get("/complaints", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const { category, status, page = "1", limit = "10" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let query = db.select().from(complaintsTable).$dynamic();
    let countQuery = db.select({ count: count() }).from(complaintsTable).$dynamic();

    const conditions = [];
    if (category) conditions.push(eq(complaintsTable.category, category));
    if (status) conditions.push(eq(complaintsTable.status, status));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
      countQuery = countQuery.where(and(...conditions));
    }

    const complaints = await query.orderBy(desc(complaintsTable.createdAt)).limit(limitNum).offset(offset);
    const [{ count: total }] = await countQuery;
    const formatted = await Promise.all(complaints.map(c => formatComplaint(c)));

    return res.json({
      complaints: formatted,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error("AdminGetComplaints error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/complaints/:id/status", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, note } = req.body;
    if (!status) return res.status(400).json({ error: "Bad Request", message: "status is required" });

    const [updated] = await db.update(complaintsTable).set({ status, updatedAt: new Date() }).where(eq(complaintsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not Found" });

    await db.insert(complaintUpdatesTable).values({ complaintId: id, status, note });

    const formatted = await formatComplaint(updated);
    return res.json(formatted);
  } catch (err) {
    console.error("AdminUpdateStatus error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/stats", authMiddleware, adminMiddleware, async (_req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(complaintsTable);
    const [pending] = await db.select({ count: count() }).from(complaintsTable).where(eq(complaintsTable.status, "pending"));
    const [inProgress] = await db.select({ count: count() }).from(complaintsTable).where(eq(complaintsTable.status, "in_progress"));
    const [resolved] = await db.select({ count: count() }).from(complaintsTable).where(eq(complaintsTable.status, "resolved"));
    const [users] = await db.select({ count: count() }).from(usersTable);

    const categoryCounts = await db.select({
      category: complaintsTable.category,
      count: count(),
    }).from(complaintsTable).groupBy(complaintsTable.category);

    return res.json({
      totalComplaints: total.count,
      pendingComplaints: pending.count,
      inProgressComplaints: inProgress.count,
      resolvedComplaints: resolved.count,
      totalUsers: users.count,
      categoryCounts: categoryCounts.map(c => ({ category: c.category, count: c.count })),
    });
  } catch (err) {
    console.error("AdminGetStats error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
