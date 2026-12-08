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
  googleLogin,
  googleCallback,
} from "../controllers/user.controllers.js";
import { authenticate } from "../middlewares/user.middleware.js";

const router = Router();

/**
 * @route POST /api/auth/register
 * @description Create a new account (buyer or seller)
 * @access Public
 */
router.post("/register", validateRegisterUser, register);

/**
 * @route POST /api/auth/login
 * @description Sign in with email and password
 * @access Public
 */
router.post("/login", validateLoginUser, login);

/**
 * @route GET /api/auth/me
 * @description Get the details of the signed-in user
 * @access Private (any signed-in user)
 */
router.get("/me", authenticate, getMe);

/**
 * @route POST /api/auth/logout
 * @description Sign out by removing the login cookie
 * @access Public
 */
router.post("/logout", logout);

/**
 * @route GET /api/auth/google
 * @description Send the user to Google's sign-in page
 * @access Public
 */
router.get("/google", googleLogin);

/**
 * @route GET /api/auth/google/callback
 * @description Google sends the user back here after sign-in
 * @access Public
 */
router.get("/google/callback", googleCallback);

export default router;
