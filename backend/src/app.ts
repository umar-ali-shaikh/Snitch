import express from "express";
import type { NextFunction, Request, Response } from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config/config.js";
import authRouter from "./routes/user.routes.js";
import productRouter from "./routes/product.routes.js";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { findOrCreateGoogleUser } from "./services/google.service.js";

const app = express();

/**
 * @description Middlewares: these run on every request, before the routes
 * cors: lets the frontend call this backend
 * morgan: prints each request in the terminal
 * express.json / urlencoded: reads the data sent in the request
 * cookieParser: reads cookies
 */
app.use(
  cors({
    origin: config.CLIENT_URL,
    credentials: true, // allow the auth cookie to be sent/received
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(passport.initialize());

/**
 * @description Setup for "Sign in with Google"
 */
passport.use(
  new GoogleStrategy(
    {
      clientID: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
      callbackURL: config.GOOGLE_CALLBACK_URL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const result = await findOrCreateGoogleUser(profile);
        if (result.user) return done(null, result.user);
        return done(null, false, { message: result.error });
      } catch (error) {
        return done(error as Error);
      }
    },
  ),
);

/**
 * @route GET /api/health
 * @description Check that the server is running
 * @access Public
 */
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});
/**
 * API Endpoints
 */
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);

/**
 * @description Runs when no route matched the request
 */
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

/**
 * @description Catches errors that were not handled anywhere else
 */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
