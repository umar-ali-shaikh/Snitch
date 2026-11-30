import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import userModel, { type IUser } from "../models/user.model.js";
import { config } from "../config/config.js";

// Lets controllers read req.user after authenticate() has run
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

/**
 * Reads the "token" cookie, verifies it and loads the user into req.user.
 * Put it in front of any route that needs a signed-in user.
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
