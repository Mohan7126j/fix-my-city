import { Router, IRouter } from "express";
import { db, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    return res.json(categories);
  } catch (err) {
    console.error("GetCategories error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
