import { Router } from "express";
import {
  postLogin,
  postLogout,
  postRefresh,
  postRegister,
} from "../controllers/auth.controller.js";

const router = Router();
router.post("/auth/register", postRegister);
router.post("/auth/login", postLogin);
router.post("/auth/refresh", postRefresh);
router.post("/auth/logout", postLogout);

export default router;
