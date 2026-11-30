import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import userModel, { type IUser } from "../models/user.model.js";
import { config } from "../config/config.js";

function sendTokenResponse(
  user: IUser,
  res: Response,
  statusCode: number,
  message: string,
) {
  const token = jwt.sign({ id: user._id }, config.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(statusCode).json({
    message,
    user: {
      id: user._id,
      email: user.email,
      contact: user.contact,
      fullname: user.fullname,
      role: user.role,
    },
  });
}

export const register = async (req: Request, res: Response) => {
  const { email, contact, password, fullname, role } = req.body;

  try {
    const existingUser = await userModel.findOne({
      $or: [{ email }, { contact }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User with this email or contact already exists",
      });
    }

    // Password is hashed by the model's pre-save hook.
    const user = await userModel.create({
      email,
      contact,
      password,
      fullname,
      role, // "buyer" | "seller" — checked by the validator; model defaults to "buyer"
    });

    return sendTokenResponse(user, res, 201, "User registered successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });

    // Same message for a wrong email or a wrong password,
    // so nobody can find out which emails are registered.
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return sendTokenResponse(user, res, 200, "Logged in successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET /api/auth/me: the signed-in user (authenticate middleware sets req.user)
export const getMe = (req: Request, res: Response) => {
  const user = req.user!;

  return res.status(200).json({
    user: {
      id: user._id,
      email: user.email,
      contact: user.contact,
      fullname: user.fullname,
      role: user.role,
    },
  });
};

// POST /api/auth/logout: clears the auth cookie
export const logout = (_req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return res.status(200).json({ message: "Logged out successfully" });
};

export const googleCallback = async (_req: Request, res: Response) => {
  console.log(_req.user);

  res.redirect("https://localhost:5173/dashboard");
};
