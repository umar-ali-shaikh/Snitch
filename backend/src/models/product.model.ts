import mongoose, { Document, Schema } from "mongoose";

export type Currency = "USD";

/**
 * @description TypeScript shape of a product (used for type checking)
 */
export interface IProduct extends Document {
  title: string;
  description: string;
  seller: mongoose.Types.ObjectId;
  price: {
    amount: number;
    currency: Currency;
  };
  images: {
    url: string;
    alt: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * @description Rules for how a product is saved in MongoDB.
 * "seller" stores the id of the user who created it.
 * "timestamps" adds createdAt and updatedAt automatically.
 */
const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    seller: { type: Schema.Types.ObjectId, ref: "user", required: true },
    price: {
      amount: { type: Number, required: true, min: 0 },
      currency: { type: String, enum: ["USD"], default: "USD" },
    },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, required: true },
      },
    ],
  },
  { timestamps: true },
);

const productModel = mongoose.model<IProduct>("product", productSchema);

export default productModel;
