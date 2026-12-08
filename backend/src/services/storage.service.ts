import ImageKit, { toFile } from "@imagekit/nodejs";
import { config } from "../config/config.js";

/**
 * @description Connection to ImageKit, the service that stores our images
 */
const client = new ImageKit({ privateKey: config.IMAGEKIT_PRIVATE_KEY });

/**
 * @description Uploads one file to ImageKit
 * @param buffer The file's content
 * @param fileName The name to save it with
 * @returns Details of the uploaded file, including its url
 */
export async function uploadFile(buffer: Buffer, fileName: string) {
  return client.files.upload({
    file: await toFile(buffer, fileName),
    fileName,
    folder: "snitch/products",
  });
}
