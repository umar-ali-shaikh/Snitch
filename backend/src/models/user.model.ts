import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export type UserRole = "buyer" | "seller";

/**
 * @description TypeScript shape of a user (used for type checking)
 */
export interface IUser extends Document {
  email: string;
  contact?: string;
  password?: string;
  googleId?: string;
  fullname: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

/**
 * @description Rules for how a user is saved in MongoDB
 */
const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    // Google accounts have no contact number or password
    contact: {
      type: String,
      required: function (this: IUser) {
        return !this.googleId;
      },
    },
    password: {
      type: String,
      required: function (this: IUser) {
        return !this.googleId;
      },
    },
    googleId: { type: String, unique: true, sparse: true },
    fullname: { type: String, required: true },
    role: { type: String, enum: ["buyer", "seller"], default: "buyer" },
  },
  { timestamps: true },
);

/**
 * @description Runs before saving: turns the password into a hash,
 * so the real password is never stored
 */
userSchema.pre("save", async function () {
  if (!this.password || !this.isModified("password")) return;

  const hash = await bcrypt.hash(this.password, 10);

  this.password = hash;
});

/**
 * @description Checks a typed password against the saved hash
 */
userSchema.methods.comparePassword = async function (
  password: string,
): Promise<boolean> {
  if (!this.password) return false;

  return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model<IUser>("user", userSchema);

export default userModel;
