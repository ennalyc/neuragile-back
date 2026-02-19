import { Router } from "express";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/user", requireAuth, (req, res) => {
  res.json({ userId: req.userId });
});

export default router;