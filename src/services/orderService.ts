/**
 * Order Service
 * Handles order and cart operations based on ORDER_API.md
 */

import { apiFetch, ApiResponse } from './api';

// Order interfaces
export interface OrderDetail {
  order_detail_id: string;
  order_detail_parent_id: string;
  order_detail_product_varian_id: string;
  order_detail_qty: number;
  order_detail_price: number;
  order_detail_subtotal: number;
}

export interface Order {
  order_id: string;
  order_customer_id: string;
  order_inv_number: string;
  order_address_id: string;
  order_delivery_type: 'delivery' | 'pickup';
  order_total_item: number;
  order_subtotal: number;
  order_discount: number;
  order_total: number;
  order_notes?: string;
  order_status: 1 | 2 | 3 | 4; // 1=selesai, 2=diproses, 3=dibatalkan, 4=pending
  order_cancel_notes?: string;
  order_processed_datetime?: string;
  order_processed_by?: string;
  order_finished_datetime?: string;
  order_finished_by?: string;
  order_create_at: string;
  customer?: {
    customer_id: string;
    customer_name: string;
  };
  address?: {
    address_id: string;
    address_detail: string;
  };
  order_detail?: OrderDetail[];
}

export interface CreateOrderRequest {
  order_customer_id: string;
  order_address_id: string;
  order_delivery_type: 'delivery' | 'pickup';
  order_notes?: string;
}

export interface CreateOrderResponse {
  order_id: string;
  order_inv_number: string;
  order_total: number;
  order_status: number;
}

// Temp Cart interfaces
export interface TempCart {
  temp_cart_id: string;
  temp_cart_order_id?: string;
  temp_cart_product_varian_id: string;
  temp_cart_user_id: string;
  temp_cart_qty: number;
}

export interface AddToCartRequest {
  temp_cart_product_varian_id: string;
  temp_cart_user_id: string;
  temp_cart_qty: number;
}

export interface UpdateCartRequest {
  temp_cart_qty: number;
}

/**
 * Create new order from temp cart
 */
export const createOrder = async (
  orderData: CreateOrderRequest
): Promise<ApiResponse<CreateOrderResponse>> => {
  return apiFetch<CreateOrderResponse>('/order', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
};

/**
 * Get all orders
 */
export const getAllOrders = async (
  status?: number,
  limit?: number,
  offset?: number
): Promise<ApiResponse<Order[]>> => {
  let endpoint = '/order';
  const params = new URLSearchParams();
  
  if (status) params.append('status', status.toString());
  if (limit) params.append('limit', limit.toString());
  if (offset) params.append('offset', offset.toString());
  
  if (params.toString()) {
    endpoint += `?${params.toString()}`;
  }
  
  return apiFetch<Order[]>(endpoint, {
    method: 'GET',
  });
};

/**
 * Get order by ID
 */
export const getOrderById = async (orderId: string): Promise<ApiResponse<Order>> => {
  return apiFetch<Order>(`/order/${orderId}`, {
    method: 'GET',
  });
};

/**
 * Get order details
 */
export const getOrderDetails = async (): Promise<ApiResponse<OrderDetail[]>> => {
  return apiFetch<OrderDetail[]>('/order_detail', {
    method: 'GET',
  });
};

/**
 * Cancel order
 */
export const cancelOrder = async (
  orderId: string,
  cancelNotes: string
): Promise<ApiResponse<Order>> => {
  return apiFetch<Order>(`/order_canceled/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ order_cancel_notes: cancelNotes }),
  });
};

/**
 * Process order (Kasir only)
 */
export const processOrder = async (orderId: string): Promise<ApiResponse<Order>> => {
  return apiFetch<Order>(`/kasir/order_processed/${orderId}`, {
    method: 'PUT',
  });
};

/**
 * Add product to cart
 */
export const addToCart = async (
  cartData: AddToCartRequest
): Promise<ApiResponse<TempCart>> => {
  return apiFetch<TempCart>('/tempcart', {
    method: 'POST',
    body: JSON.stringify(cartData),
  });
};

/**
 * Update cart item quantity
 */
export const updateCartItem = async (
  productVarianId: string,
  userId: string,
  qty: number
): Promise<ApiResponse<TempCart>> => {
  return apiFetch<TempCart>(`/tempcart/${productVarianId}/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ temp_cart_qty: qty }),
  });
};

/**
 * Remove item from cart
 */
export const removeFromCart = async (
  productVarianId: string,
  userId: string
): Promise<ApiResponse<any>> => {
  return apiFetch<any>(`/tempcart/${productVarianId}/${userId}`, {
    method: 'DELETE',
  });
};

/**
 * Get user's cart items
 */
export const getCartItems = async (userId: string): Promise<ApiResponse<TempCart[]>> => {
  return apiFetch<TempCart[]>(`/tempcart/${userId}`, {
    method: 'GET',
  });
};
