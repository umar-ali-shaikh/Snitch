import type { NextFunction, Request, Response } from "express";
import multer from "multer";

/**
 * @description Multer reads the files sent in a form.
 * Rules: only images, at most 7 files, each at most 5 MB
 */
const upload = multer({
  storage: multer.memoryStorage(), // files stay in memory, then go to ImageKit
  limits: { fileSize: 5 * 1024 * 1024, files: 7 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith("image/")) return callback(null, true);
    callback(new Error("Only image files are allowed"));
  },
}).array("images", 7);

/**
 * @description Runs the upload and puts the images in req.files
 * @returns 400 if a file breaks the rules
 */
export const uploadProductImages = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  upload(req, res, (error: unknown) => {
    if (error) {
      return res.status(400).json({ message: (error as Error).message });
    }
    next();
  });
};
