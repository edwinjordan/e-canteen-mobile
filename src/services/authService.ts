/**
 * Authentication Service
 * Handles login, logout, and token verification
 */

import { apiFetch, saveToken, removeToken, saveFcmToken, getFcmToken, removeFcmToken, ApiResponse } from './api';

export interface LoginRequest {
  phonenumber: string;
  password: string;
  fcm_token?: string;
  user_device_metadata?: string;
}

export interface UserData {
  user_id: string;
  user_name: string;
  user_email: string;
  user_role_id: string;
}

export interface LogoutRequest {
  user_fcmtoken?: string;
  user_device_metadata?: string;
}

/**
 * Login kasir user
 */
export const login = async (credentials: LoginRequest): Promise<ApiResponse<string>> => {
  const response = await apiFetch<string>('/customer/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  // Save token to localStorage
  if (!response.error && response.data) {
    saveToken(response.data);

    // Save FCM token if provided
    if (credentials.fcm_token) {
      saveFcmToken(credentials.fcm_token);
    }
  }

  return response;
};

/**
 * Logout kasir user
 */
export const logout = async (payload?: LogoutRequest): Promise<ApiResponse<null>> => {
  // Get FCM token from localStorage if not provided in payload
  const fcmToken = payload?.user_fcmtoken || getFcmToken();

  const logoutPayload: LogoutRequest = {
    user_fcmtoken: fcmToken || undefined,
    user_device_metadata: payload?.user_device_metadata,
  };

  const response = await apiFetch<null>('/customer/logout', {
    method: 'PUT',
    body: JSON.stringify(logoutPayload),
  });

  // Remove tokens from localStorage
  removeToken();
  removeFcmToken();

  return response;
};

/**
 * Verify token and get user data
 */
export const verifyToken = async (): Promise<ApiResponse<UserData>> => {
  return apiFetch<UserData>('/verify-token', {
    method: 'GET',
  });
};
