import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import complaintsRouter from "./complaints.js";
import categoriesRouter from "./categories.js";
import adminRouter from "./admin.js";
import contactRouter from "./contact.js";
import myRouter from "./my.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/complaints", complaintsRouter);
router.use("/my", myRouter);
router.use("/categories", categoriesRouter);
router.use("/admin", adminRouter);
router.use("/contact", contactRouter);

export default router;
