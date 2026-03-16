import { Router, IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware, generateToken, AuthRequest } from "../middleware/auth.js";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    username: user.username,
    phone: user.phone,
    city: user.city,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Bad Request", message: "name, email, password are required" });
    }
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Bad Request", message: "Email already registered" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === "admin" ? "admin" : "citizen";
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      password: hashedPassword,
      role: userRole,
    }).returning();
    const token = generateToken(user.id, user.role);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Internal Server Error", message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Bad Request", message: "email and password are required" });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    }
    const token = generateToken(user.id, user.role);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal Server Error", message: "Login failed" });
  }
});

router.get("/me", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    if (!user) {
      return res.status(404).json({ error: "Not Found", message: "User not found" });
    }
    return res.json(formatUser(user));
  } catch (err) {
    console.error("GetMe error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/profile", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { name, username, phone, city, bio, avatarUrl } = req.body;
    const updates: Partial<typeof usersTable.$inferSelect> = {};
    if (name !== undefined) updates.name = name;
    if (username !== undefined) updates.username = username;
    if (phone !== undefined) updates.phone = phone;
    if (city !== undefined) updates.city = city;
    if (bio !== undefined) updates.bio = bio;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

    const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId!)).returning();
    return res.json(formatUser(user));
  } catch (err) {
    console.error("UpdateProfile error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
