import { Router } from "express";
import { authenticateSeller } from "../middlewares/user.middleware.js";
import { uploadProductImages } from "../middlewares/upload.middleware.js";
import { validateCreateProduct } from "../validator/product.validator.js";
import {
  createProduct,
  getSellerProduct,
} from "../controllers/product.controllers.js";

const router = Router();

/**
 * @route POST /api/products
 * @description Create a new product
 * @access Private (Seller only)
 */
router.post(
  "/",
  authenticateSeller,
  uploadProductImages,
  validateCreateProduct,
  createProduct,
);

/**
 * @route GET /api/products/seller
 * @description Get all product of the authenticated seller
 * @access Private (Seller only)
 */
router.get("/seller", authenticateSeller, getSellerProduct);

export default router;
