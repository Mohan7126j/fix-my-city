import { Router, IRouter } from "express";
import { db, complaintsTable, usersTable, complaintLikesTable, commentsTable } from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router: IRouter = Router();

async function formatComplaint(complaint: typeof complaintsTable.$inferSelect, userId?: number) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, complaint.userId)).limit(1);
  const [likesResult] = await db.select({ count: count() }).from(complaintLikesTable).where(eq(complaintLikesTable.complaintId, complaint.id));
  const [commentsResult] = await db.select({ count: count() }).from(commentsTable).where(eq(commentsTable.complaintId, complaint.id));
  let isLiked = false;
  if (userId) {
    const like = await db.select().from(complaintLikesTable).where(
      and(eq(complaintLikesTable.complaintId, complaint.id), eq(complaintLikesTable.userId, userId))
    ).limit(1);
    isLiked = like.length > 0;
  }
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
    isLiked,
    createdAt: complaint.createdAt.toISOString(),
    updatedAt: complaint.updatedAt.toISOString(),
  };
}

router.get("/complaints", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { status, page = "1", limit = "10" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const baseCondition = eq(complaintsTable.userId, req.userId!);
    const conditions = status ? and(baseCondition, eq(complaintsTable.status, status)) : baseCondition;

    const complaints = await db.select().from(complaintsTable).where(conditions).orderBy(desc(complaintsTable.createdAt)).limit(limitNum).offset(offset);
    const [{ count: total }] = await db.select({ count: count() }).from(complaintsTable).where(conditions);

    const [activeRes] = await db.select({ count: count() }).from(complaintsTable).where(and(baseCondition, eq(complaintsTable.status, "in_progress")));
    const [resolvedRes] = await db.select({ count: count() }).from(complaintsTable).where(and(baseCondition, eq(complaintsTable.status, "resolved")));
    const [pendingRes] = await db.select({ count: count() }).from(complaintsTable).where(and(baseCondition, eq(complaintsTable.status, "pending")));

    const formatted = await Promise.all(complaints.map(c => formatComplaint(c, req.userId)));

    return res.json({
      complaints: formatted,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      activeCount: activeRes.count,
      resolvedCount: resolvedRes.count,
      pendingCount: pendingRes.count,
    });
  } catch (err) {
    console.error("GetMyComplaints error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
