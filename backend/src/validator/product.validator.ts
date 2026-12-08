import type { NextFunction, Request, Response } from "express";
import { body, validationResult } from "express-validator";

/**
 * @description Runs after the rules below.
 * @returns 400 with the list of errors if any rule failed
 */
const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

/**
 * @description Rules for the data sent while creating a product
 */
export const validateCreateProduct = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("priceAmount")
    .isFloat({ min: 0 })
    .withMessage("Price must be a number, 0 or more"),
  body("priceCurrency")
    .optional()
    .isIn(["USD"])
    .withMessage("Currency must be USD"),
  validateRequest,
];
