import type { Request, Response } from "express";
import productModel from "../models/product.model.js";
import { uploadFile } from "../services/storage.service.js";

/**
 * @route POST /api/products
 * @description Uploads 1-7 images, then saves the product in the database
 * @access Private (Seller only)
 *
 * Send the data as multipart/form-data:
 * title, description, priceAmount, priceCurrency (optional), images
 */
export const createProduct = async (req: Request, res: Response) => {
  const { title, description, priceAmount, priceCurrency } = req.body;
  const files = (req.files ?? []) as Express.Multer.File[];

  if (files.length === 0) {
    return res.status(400).json({ message: "Add at least one product image" });
  }

  try {
    const images = await Promise.all(
      files.map(async (file) => {
        const uploaded = await uploadFile(file.buffer, file.originalname);
        return { url: uploaded.url!, alt: title };
      }),
    );

    const product = await productModel.create({
      title,
      description,
      seller: req.user!._id,
      price: { amount: Number(priceAmount), currency: priceCurrency },
      images,
    });

    return res
      .status(201)
      .json({ message: "Product created successfully", product });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * @route GET /api/products/seller
 * @description Returns all products created by the signed-in seller
 * @access Private (Seller only)
 */
export const getSellerProduct = async (req: Request, res: Response) => {
  try {
    const seller = req.user!;
    const products = await productModel.find({ seller: seller._id });

    return res.status(200).json({
      message: "Products fetched successfully",
      success: true,
      products,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
