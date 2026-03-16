import { Router, IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const { fullName, email, message } = req.body;
    if (!fullName || !email || !message) {
      return res.status(400).json({ error: "Bad Request", message: "fullName, email, message are required" });
    }
    await db.insert(contactMessagesTable).values({ fullName, email, message });
    return res.json({ message: "Message sent successfully! We'll get back to you soon." });
  } catch (err) {
    console.error("Contact error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
