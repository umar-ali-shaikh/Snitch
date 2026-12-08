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
 * @description Rules for the data sent while registering
 */
export const validateRegisterUser = [
  body("fullname").trim().notEmpty().withMessage("Full name is required"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),
  body("contact")
    .trim()
    .isMobilePhone("any")
    .withMessage("A valid contact number is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("role")
    .optional()
    .isIn(["buyer", "seller"])
    .withMessage("Role must be either buyer or seller"),
  validateRequest,
];

/**
 * @description Rules for the data sent while logging in
 */
export const validateLoginUser = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
  validateRequest,
];
