import { Router, IRouter } from "express";
import { db, complaintsTable, usersTable, complaintLikesTable, commentsTable, complaintUpdatesTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { authMiddleware, optionalAuthMiddleware, adminMiddleware, AuthRequest } from "../middleware/auth.js";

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

router.get("/", optionalAuthMiddleware, async (req: AuthRequest, res) => {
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

    const formatted = await Promise.all(complaints.map(c => formatComplaint(c, req.userId)));

    return res.json({
      complaints: formatted,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error("GetComplaints error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { title, description, category, location, imageUrl } = req.body;
    if (!title || !description || !category || !location) {
      return res.status(400).json({ error: "Bad Request", message: "title, description, category, location are required" });
    }
    const [complaint] = await db.insert(complaintsTable).values({
      title,
      description,
      category,
      location,
      imageUrl: imageUrl || null,
      status: "pending",
      userId: req.userId!,
    }).returning();

    await db.insert(complaintUpdatesTable).values({
      complaintId: complaint.id,
      status: "pending",
      note: "Complaint submitted",
    });

    const formatted = await formatComplaint(complaint, req.userId);
    return res.status(201).json(formatted);
  } catch (err) {
    console.error("CreateComplaint error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/my", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { status, page = "1", limit = "10" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let query = db.select().from(complaintsTable).where(eq(complaintsTable.userId, req.userId!)).$dynamic();
    let countQuery = db.select({ count: count() }).from(complaintsTable).where(eq(complaintsTable.userId, req.userId!)).$dynamic();

    if (status) {
      query = query.where(and(eq(complaintsTable.userId, req.userId!), eq(complaintsTable.status, status)));
      countQuery = countQuery.where(and(eq(complaintsTable.userId, req.userId!), eq(complaintsTable.status, status)));
    }

    const complaints = await query.orderBy(desc(complaintsTable.createdAt)).limit(limitNum).offset(offset);
    const [{ count: total }] = await countQuery;

    const [activeRes] = await db.select({ count: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, req.userId!), eq(complaintsTable.status, "in_progress")));
    const [resolvedRes] = await db.select({ count: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, req.userId!), eq(complaintsTable.status, "resolved")));
    const [pendingRes] = await db.select({ count: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, req.userId!), eq(complaintsTable.status, "pending")));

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

router.get("/:id", optionalAuthMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [complaint] = await db.select().from(complaintsTable).where(eq(complaintsTable.id, id)).limit(1);
    if (!complaint) {
      return res.status(404).json({ error: "Not Found", message: "Complaint not found" });
    }
    const formatted = await formatComplaint(complaint, req.userId);
    return res.json(formatted);
  } catch (err) {
    console.error("GetComplaint error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(complaintsTable).where(eq(complaintsTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Not Found" });
    if (existing.userId !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const { title, description, category, location, imageUrl } = req.body;
    const updates: Partial<typeof complaintsTable.$inferSelect> = { updatedAt: new Date() };
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (category) updates.category = category;
    if (location) updates.location = location;
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;

    const [updated] = await db.update(complaintsTable).set(updates).where(eq(complaintsTable.id, id)).returning();
    const formatted = await formatComplaint(updated, req.userId);
    return res.json(formatted);
  } catch (err) {
    console.error("UpdateComplaint error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(complaintsTable).where(eq(complaintsTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Not Found" });
    if (existing.userId !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    await db.delete(complaintsTable).where(eq(complaintsTable.id, id));
    return res.json({ message: "Complaint deleted successfully" });
  } catch (err) {
    console.error("DeleteComplaint error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id/status", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, note } = req.body;
    if (!status) return res.status(400).json({ error: "Bad Request", message: "status is required" });

    const [updated] = await db.update(complaintsTable).set({ status, updatedAt: new Date() }).where(eq(complaintsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not Found" });

    await db.insert(complaintUpdatesTable).values({ complaintId: id, status, note });

    const formatted = await formatComplaint(updated, req.userId);
    return res.json(formatted);
  } catch (err) {
    console.error("UpdateStatus error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/:id/like", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await db.select().from(complaintLikesTable).where(
      and(eq(complaintLikesTable.complaintId, id), eq(complaintLikesTable.userId, req.userId!))
    ).limit(1);

    let liked: boolean;
    if (existing.length > 0) {
      await db.delete(complaintLikesTable).where(
        and(eq(complaintLikesTable.complaintId, id), eq(complaintLikesTable.userId, req.userId!))
      );
      liked = false;
    } else {
      await db.insert(complaintLikesTable).values({ complaintId: id, userId: req.userId! });
      liked = true;
    }
    const [{ count: likesCount }] = await db.select({ count: count() }).from(complaintLikesTable).where(eq(complaintLikesTable.complaintId, id));
    return res.json({ liked, likesCount });
  } catch (err) {
    console.error("LikeComplaint error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id/comments", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const comments = await db.select().from(commentsTable).where(eq(commentsTable.complaintId, id)).orderBy(desc(commentsTable.createdAt));
    const formatted = await Promise.all(comments.map(async (c) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, c.userId)).limit(1);
      return {
        id: c.id,
        complaintId: c.complaintId,
        userId: c.userId,
        userName: user?.name || "Unknown",
        userAvatar: user?.avatarUrl || null,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
      };
    }));
    return res.json(formatted);
  } catch (err) {
    console.error("GetComments error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/:id/comments", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "Bad Request", message: "content is required" });
    const [comment] = await db.insert(commentsTable).values({ complaintId: id, userId: req.userId!, content }).returning();
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    return res.status(201).json({
      id: comment.id,
      complaintId: comment.complaintId,
      userId: comment.userId,
      userName: user?.name || "Unknown",
      userAvatar: user?.avatarUrl || null,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("AddComment error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
