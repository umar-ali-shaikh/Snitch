import { api } from "../../../lib/axios";
import type { Product } from "../state/product.slice";

/**
 * Create product (seller only)
 * POST /products with multipart/form-data:
 * title, description, priceAmount, priceCurrency (optional), images
 */
export async function createProduct(formData: FormData): Promise<Product> {
  const { data } = await api.post<{ product: Product }>("/products", formData);
  return data.product;
}

/**
 * Products of the signed-in seller
 * GET /products/seller
 */
export async function getSellerProduct(): Promise<Product[]> {
  const { data } = await api.get<{ products: Product[] }>("/products/seller");
  return data.products;
}
