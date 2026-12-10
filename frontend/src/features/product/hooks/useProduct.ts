import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { createProduct, getSellerProduct } from "../api/product.api";
import { setSellerProducts } from "../state/product.slice";
import type { Product } from "../state/product.slice";

export const useProduct = () => {
  const dispatch = useAppDispatch();
  const sellerProducts = useAppSelector(
    (state) => state.product.sellerProducts,
  );

  // Errors are thrown to the caller, so the page can show them
  function handleCreateProduct(formData: FormData): Promise<Product> {
    return createProduct(formData);
  }

  // Loads the signed-in seller's products into the store
  const handleGetSellerProducts = useCallback(async () => {
    const products = await getSellerProduct();
    dispatch(setSellerProducts(products));
    return products;
  }, [dispatch]);

  return {
    sellerProducts,
    handleCreateProduct,
    handleGetSellerProducts,
  };
};
