/**
 * Dashboard Service
 * Handles dashboard statistics and data
 */

import { apiFetch, ApiResponse, getCustomerIdFromToken } from './api';

export interface MonthlySalesData {
  month: number;
  month_name: string;
  year: number;
  total_sales: number;
}

export interface TopProductData {
  product_id: string;
  product_name: string;
  variant_name: string;
  total_quantity: number;
  total_sales: number;
}

export interface DashboardStats {
  total_sales: number;
  total_transactions: number;
  total_customers: number;
  total_product_customers: number;
  monthly_sales: MonthlySalesData[];
  top_products: TopProductData[];
}

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (year?: number): Promise<ApiResponse<DashboardStats>> => {
  // Get customer_id from JWT token
  const customerId = getCustomerIdFromToken();

  // Build query parameters
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (customerId) params.append('customer_id', customerId);

  const endpoint = params.toString() ? `/dashboard/stats?${params.toString()}` : '/dashboard/stats';

  return apiFetch<DashboardStats>(endpoint, {
    method: 'GET',
  });
};
