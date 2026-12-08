import dns from "node:dns";
import mongoose from "mongoose";
import { config } from "./config.js";

// On this machine Node's DNS points at 127.0.0.1, which refuses the SRV lookup
// that "mongodb+srv://" URIs need (error: querySrv ECONNREFUSED).
// Use public DNS servers (Google, Cloudflare) for those lookups instead.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

/**
 * @description Connects the app to MongoDB
 */
export const connectToDatabase = async () => {
  await mongoose.connect(config.MONGO_URI);
  console.log("Connected to MongoDB");
};
