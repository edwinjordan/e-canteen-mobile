/**
 * Product Service
 * Handles product and product variant operations
 */

import { apiFetch, ApiResponse } from './api';

export interface ProductCategory {
  category_id: string;
  category_name: string;
}

export interface ProductVariant {
  product_varian_id: string;
  product_varian_product_id: string;
  product_varian_name: string;
  product_varian_price: number;
  product_varian_stock: number;
  product_varian_is_active: boolean;
}

export interface Product {
  product_id: string;
  product_name: string;
  product_code: string;
  product_category_id: string;
  product_description?: string;
  product_image?: string;
  product_is_active: boolean;
  category?: ProductCategory;
  variants?: ProductVariant[];
}

/**
 * Get all products with variants
 */
export const getAllProducts = async (): Promise<ApiResponse<Product[]>> => {
  return apiFetch<Product[]>('/products', {
    method: 'GET',
  });
};

/**
 * Get product by ID
 */
export const getProductById = async (productId: string): Promise<ApiResponse<Product>> => {
  return apiFetch<Product>(`/products/${productId}`, {
    method: 'GET',
  });
};

/**
 * Get all product categories
 */
export const getAllCategories = async (): Promise<ApiResponse<ProductCategory[]>> => {
  return apiFetch<ProductCategory[]>('/categories', {
    method: 'GET',
  });
};

/**
 * Get products by category
 */
export const getProductsByCategory = async (
  categoryId: string
): Promise<ApiResponse<Product[]>> => {
  return apiFetch<Product[]>(`/products/category/${categoryId}`, {
    method: 'GET',
  });
};

/**
 * Search products
 */
export const searchProducts = async (query: string): Promise<ApiResponse<Product[]>> => {
  return apiFetch<Product[]>(`/products/search?q=${encodeURIComponent(query)}`, {
    method: 'GET',
  });
};
