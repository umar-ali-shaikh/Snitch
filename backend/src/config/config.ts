import dotenv from "dotenv";

/**
 * @description Loads the values from .env and checks them.
 * The server stops with a clear message if a required value is missing.
 */
dotenv.config();

type Config = {
  readonly MONGO_URI: string;
  readonly PORT: number;
  readonly JWT_SECRET: string;
  readonly CLIENT_URL: string;
  readonly GOOGLE_CLIENT_ID: string;
  readonly GOOGLE_CLIENT_SECRET: string;
  readonly GOOGLE_CALLBACK_URL: string;
  readonly IMAGEKIT_PRIVATE_KEY: string;
};

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error("JWT_SECRET is required. Add it to backend/.env.");
}

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  throw new Error("MONGO_URI is required. Add it to backend/.env.");
}

const googleClientId = process.env.GOOGLE_CLIENT_ID;
if (!googleClientId) {
  throw new Error("GOOGLE_CLIENT_ID is required. Add it to backend/.env.");
}

const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!googleClientSecret) {
  throw new Error("GOOGLE_CLIENT_SECRET is required. Add it to backend/.env.");
}

const imageKitPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY;
if (!imageKitPrivateKey) {
  throw new Error(
    "IMAGEKIT_PRIVATE_KEY is required. Add it to the backend/.env.",
  );
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

export const config: Config = {
  MONGO_URI: mongoUri,
  PORT: port,
  JWT_SECRET: jwtSecret,
  GOOGLE_CLIENT_ID: googleClientId,
  GOOGLE_CLIENT_SECRET: googleClientSecret,
  IMAGEKIT_PRIVATE_KEY: imageKitPrivateKey,
  
  // Must match an authorized redirect URI in Google Cloud Console
  GOOGLE_CALLBACK_URL:
    process.env.GOOGLE_CALLBACK_URL ??
    `http://localhost:${port}/api/auth/google/callback`,
  // Frontend origin allowed by CORS (Vite dev server by default)
  CLIENT_URL: process.env.CLIENT_URL ?? "http://localhost:5173",
};
