import { Router } from "express";
import {
  validateRegisterUser,
  validateLoginUser,
} from "../validator/auth.validator.js";
import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/auth.controllers.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import passport from "passport";

const router = Router();

router.post("/register", validateRegisterUser, register);
router.post("/login", validateLoginUser, login);
router.get("/me", authenticate, getMe);
router.post("/logout", logout);
router.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);
router.get(
  "/auth/google/callback",
  passport.authenticate("google", { session: false }),
);

export default router;
