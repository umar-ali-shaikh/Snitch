import { body } from "express-validator";
import type { Profile } from "passport-google-oauth20";
import userModel from "../models/user.model.js";

/**
 * @description Writes the email in one standard form, the same way
 * register and login do, so that the emails match
 */
async function normalizeEmail(email: string): Promise<string> {
  const request = { body: { email } };
  await body("email").normalizeEmail().run(request);
  return request.body.email;
}

/**
 * @description Finds the user for a Google account, or creates one the first time
 * @returns { user } on success, or { error } if the account cannot be used
 */
export async function findOrCreateGoogleUser(profile: Profile) {
  const googleUser = await userModel.findOne({ googleId: profile.id });
  if (googleUser) return { user: googleUser };

  const rawEmail = profile.emails?.[0]?.value;
  if (!rawEmail || !profile._json.email_verified) {
    return { error: "google_failed" as const };
  }
  const email = await normalizeEmail(rawEmail);

  // Not linked automatically: registration doesn't verify emails, so someone
  // else could have created this account and still know its password.
  if (await userModel.exists({ email })) {
    return { error: "email_exists" as const };
  }

  const user = await userModel.create({
    googleId: profile.id,
    email,
    fullname: profile.displayName || email,
  });
  return { user };
}
