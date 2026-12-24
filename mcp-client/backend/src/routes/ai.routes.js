import { Router } from "express";
import { requireJwt } from "../middleware/auth.js";
import { postChat } from "../controllers/ai.controller.js";
const router = Router();
router.post("/chat", requireJwt, postChat);
export default router;
