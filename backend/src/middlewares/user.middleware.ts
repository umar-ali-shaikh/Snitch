import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import userModel, { type IUser, type UserRole } from "../models/user.model.js";
import { config } from "../config/config.js";

// Lets controllers read req.user after authenticate() has run
declare global {
  namespace Express {
    // Passport already declares req.user as Express.User
    interface User extends IUser {}
  }
}

/**
 * @description Checks that the user is logged in.
 * It reads the "token" cookie, verifies it and puts the user in req.user.
 * @returns 401 if the user is not logged in
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token: string | undefined = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    const id = typeof decoded === "object" ? decoded.id : undefined;

    const user = id ? await userModel.findById(id).select("-password") : null;
    if (!user) {
      return res
        .status(401)
        .json({ message: "Your session has ended, please sign in again" });
    }

    req.user = user;
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has ended, please sign in again" });
  }
};

/**
 * @description Checks the user's role. Must run after authenticate.
 * @returns 403 if the role does not match
 */
const requireRole =
  (role: UserRole) => (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return res
        .status(403)
        .json({ message: `Only a ${role} account can do this` });
    }

    next();
  };

/**
 * @description Ready-made checks for routes: first login, then role
 */
export const authenticateSeller = [authenticate, requireRole("seller")];
export const authenticateBuyer = [authenticate, requireRole("buyer")];
