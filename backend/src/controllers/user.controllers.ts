import type { NextFunction, Request, Response } from "express";
import { randomBytes } from "node:crypto";
import passport from "passport";
import jwt from "jsonwebtoken";
import userModel, { type IUser } from "../models/user.model.js";
import { config } from "../config/config.js";

/**
 * @description Creates a login token (JWT, valid 7 days) and saves it in a cookie.
 * httpOnly means JavaScript in the browser cannot read the cookie.
 */
function setAuthCookie(user: IUser, res: Response) {
  const token = jwt.sign({ id: user._id }, config.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

/**
 * @description Logs the user in and sends their details back.
 * The password is never included in the response.
 */
function sendTokenResponse(
  user: IUser,
  res: Response,
  statusCode: number,
  message: string,
) {
  setAuthCookie(user, res);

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

/**
 * @route POST /api/auth/register
 * @description Creates a new user, if the email and contact are not already used
 * @access Public
 */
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

/**
 * @route POST /api/auth/login
 * @description Checks email and password, then logs the user in
 * @access Public
 */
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

/**
 * @route GET /api/auth/me
 * @description Returns the signed-in user (req.user is set by authenticate)
 * @access Private (any signed-in user)
 */
export const getMe = (req: Request, res: Response) => {
  try {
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
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * @route POST /api/auth/logout
 * @description Removes the login cookie
 * @access Public
 */
export const logout = (_req: Request, res: Response) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// "lax" so the cookie comes back when Google redirects to the callback
const stateCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
} as const;

/**
 * @route GET /api/auth/google
 * @description Sends the user to Google's permission screen
 * @access Public
 */
export const googleLogin = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Random value checked in the callback to block forged sign-in requests
    const state = randomBytes(16).toString("hex");
    res.cookie("oauth_state", state, {
      ...stateCookieOptions,
      maxAge: 10 * 60 * 1000,
    });

    passport.authenticate("google", {
      scope: ["profile", "email"],
      session: false,
      state,
    })(req, res, next);
  } catch (error) {
    console.log(error);
    return res.redirect(`${config.CLIENT_URL}/login?error=google_failed`);
  }
};

/**
 * @route GET /api/auth/google/callback
 * @description Logs the user in after Google confirms who they are
 * @access Public
 */
export const googleCallback = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const fail = (code: string) =>
    res.redirect(`${config.CLIENT_URL}/login?error=${code}`);

  const expectedState: string | undefined = req.cookies?.oauth_state;
  res.clearCookie("oauth_state", stateCookieOptions);

  if (!expectedState || req.query.state !== expectedState) {
    return fail("google_failed");
  }

  passport.authenticate(
    "google",
    { session: false },
    (
      error: unknown,
      user: Express.User | false | undefined,
      info: { message?: string } | undefined,
    ) => {
      try {
        if (error) console.log(error);
        if (error || !user) {
          return fail(
            info?.message === "email_exists" ? "email_exists" : "google_failed",
          );
        }

        setAuthCookie(user, res);
        return res.redirect(`${config.CLIENT_URL}/dashboard`);
      } catch (error) {
        console.log(error);
        return fail("google_failed");
      }
    },
  )(req, res, next);
};
