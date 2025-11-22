/**
 * API Service - Base configuration and utilities
 */

const API_BASE_URL = 'http://127.0.0.1:3000/api';

export interface ApiResponse<T> {
  error: boolean;
  message: string;
  data: T;
}

/**
 * Get stored JWT token from localStorage
 */
export const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

/**
 * Save JWT token to localStorage
 */
export const saveToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

/**
 * Remove JWT token from localStorage
 */
export const removeToken = (): void => {
  localStorage.removeItem('auth_token');
};

/**
 * Save FCM token to localStorage
 */
export const saveFcmToken = (token: string): void => {
  localStorage.setItem('fcm_token', token);
};

/**
 * Get stored FCM token from localStorage
 */
export const getFcmToken = (): string | null => {
  return localStorage.getItem('fcm_token');
};

/**
 * Remove FCM token from localStorage
 */
export const removeFcmToken = (): void => {
  localStorage.removeItem('fcm_token');
};


/**
 * Decode JWT token and extract customer_id
 */
export const getCustomerIdFromToken = (): string | null => {
  const token = getToken();
  if (!token) return null;

  try {
    // JWT token format: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    // Decode the payload (second part)
    const payload = JSON.parse(atob(parts[1]));

    // Extract customer_id from payload
    return payload.customer_id || payload.user_id || null;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return getToken() !== null;
};

/**
 * Base fetch wrapper with authentication
 */
export const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const token = getToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  console.log(`[API] ${options.method || 'GET'} ${url}`);
  if (options.body) {
    console.log('[API] Request body:', JSON.parse(options.body as string));
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    console.log(`[API] Response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        console.error('[API] Error response:', errorData);
      } catch (e) {
        errorData = {
          error: true,
          message: `HTTP ${response.status}: ${response.statusText}`,
          data: null,
        };
        console.error('[API] Failed to parse error response');
      }
      throw errorData;
    }

    const data = await response.json();
    console.log('[API] Success response:', data);
    return data;
  } catch (error: any) {
    // Network error or fetch failed
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      console.error('[API] Network error - Backend server might be down or CORS issue');
      console.error('[API] Make sure backend is running on:', API_BASE_URL);
      throw {
        error: true,
        message: 'Tidak dapat terhubung ke server. Pastikan backend berjalan di ' + API_BASE_URL,
        data: null,
      };
    }
    throw error;
  }
};

