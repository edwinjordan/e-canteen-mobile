/**
 * Transaction Service
 * Handles POS/Cashier transactions
 */

import { apiFetch, ApiResponse } from './api';

export interface TransactionDetail {
  trans_detail_product_varian_id: string;
  trans_detail_qty: number;
  trans_detail_price: number;
  trans_detail_subtotal: number;
}

export interface TransactionRequest {
  trans_user_id: string;
  trans_customer_id?: string;
  trans_order_id?: string;
  trans_invoice: string;
  trans_qty_total: number;
  trans_product_total: number;
  trans_subtotal: number;
  trans_discount: number;
  trans_total: number;
  trans_received_total: number;
  trans_refund_total: number;
  trans_status: number;
  trans_detail: TransactionDetail[];
}

export interface TransactionResponse {
  trans_id: string;
  trans_invoice: string;
  trans_total: number;
  trans_create_at: string;
}

export interface Transaction {
  trans_id: string;
  trans_user_id: string;
  trans_customer_id: string;
  trans_order_id: string;
  trans_invoice: string;
  trans_qty_total: number;
  trans_product_total: number;
  trans_subtotal: number;
  trans_discount: number;
  trans_total: number;
  trans_received_total: number;
  trans_refund_total: number;
  trans_status: number;
  trans_create_at: string;
  customer?: {
    customer_id: string;
    customer_name: string;
  };
  user?: {
    user_id: string;
    user_name: string;
  };
}

/**
 * Create new transaction
 */
export const createTransaction = async (
  transaction: TransactionRequest
): Promise<ApiResponse<TransactionResponse>> => {
  return apiFetch<TransactionResponse>('/kasir/transaction', {
    method: 'POST',
    body: JSON.stringify(transaction),
  });
};

/**
 * Get all transactions
 */
export const getAllTransactions = async (): Promise<ApiResponse<Transaction[]>> => {
  return apiFetch<Transaction[]>('/transaction', {
    method: 'GET',
  });
};

/**
 * Get transaction by ID
 */
export const getTransactionById = async (transId: string): Promise<ApiResponse<Transaction>> => {
  return apiFetch<Transaction>(`/kasir/transaction/${transId}`, {
    method: 'GET',
  });
};

/**
 * Get transaction details
 */
export const getTransactionDetails = async (transId: string): Promise<ApiResponse<TransactionDetail[]>> => {
  return apiFetch<TransactionDetail[]>(`/kasir/transaction_detail?trans_id=${transId}`, {
    method: 'GET',
  });
};

/**
 * Get transaction summary
 */
export interface TransactionSummary {
  total_transactions: number;
  total_sales: number;
  total_discount: number;
  average_transaction: number;
}

export const getTransactionSummary = async (): Promise<ApiResponse<TransactionSummary>> => {
  return apiFetch<TransactionSummary>('/kasir/transaction_summary', {
    method: 'GET',
  });
};
