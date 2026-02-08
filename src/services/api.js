/**
 * API Client for Custom Nails API
 * Handles authenticated requests with Auth0 tokens
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(message, code, details, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

/**
 * Makes an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/users/me')
 * @param {Function} getAccessToken - Function to get Auth0 access token
 * @param {Object} options - Fetch options
 * @returns {Promise<any>} Response data
 * @throws {ApiError} If the request fails
 */
export async function apiRequest(endpoint, getAccessToken, options = {}) {
  try {
    // Get the access token from Auth0
    const token = await getAccessToken();

    // Prepare headers
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    };

    // Make the request
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Parse the response
    const data = await response.json();

    // Handle error responses
    if (!response.ok) {
      const errorData = data.error || {};
      throw new ApiError(
        errorData.message || 'An error occurred',
        errorData.code || 'UNKNOWN_ERROR',
        errorData.details,
        response.status
      );
    }

    // Return the data
    return data;
  } catch (error) {
    // If it's already an ApiError, rethrow it
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle network errors or other issues
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new ApiError(
        'Network error. Please check your internet connection.',
        'NETWORK_ERROR',
        null,
        0
      );
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      throw new ApiError(
        'Invalid response from server',
        'PARSE_ERROR',
        null,
        0
      );
    }

    // Generic error
    throw new ApiError(
      error.message || 'An unexpected error occurred',
      'UNKNOWN_ERROR',
      null,
      0
    );
  }
}

/**
 * API service with methods for each endpoint
 */
export const api = {
  /**
   * Get current user profile
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @returns {Promise<import('../types').User>}
   */
  async getMe(getAccessToken) {
    const response = await apiRequest('/users/me', getAccessToken);
    return response.data;
  },

  /**
   * Create user from Auth0 userinfo
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @returns {Promise<import('../types').User>}
   */
  async createUser(getAccessToken) {
    const response = await apiRequest('/users', getAccessToken, {
      method: 'POST',
    });
    return response.data;
  },

  /**
   * Update user profile
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {Object} data - Profile data to update
   * @param {string} [data.name] - User's name
   * @param {string} [data.email] - User's email
   * @returns {Promise<import('../types').User>}
   */
  async updateMe(getAccessToken, data) {
    const response = await apiRequest('/users/me', getAccessToken, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * List orders with pagination
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {Object} params - Query parameters
   * @param {number} [params.page=1] - Page number
   * @param {number} [params.limit=10] - Items per page
   * @returns {Promise<{data: import('../types').Order[], pagination: import('../types').PaginationInfo}>}
   */
  async getOrders(getAccessToken, params = {}) {
    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 10,
    });

    const response = await apiRequest(
      `/orders?${queryParams.toString()}`,
      getAccessToken
    );

    return {
      data: response.data,
      pagination: response.pagination,
    };
  },

  /**
   * Get a single order by ID
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @returns {Promise<import('../types').Order>}
   */
  async getOrder(getAccessToken, orderId) {
    const response = await apiRequest(`/orders/${orderId}`, getAccessToken);
    return response.data;
  },

  /**
   * Assign order to current technician
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @returns {Promise<import('../types').Order>}
   */
  async assignOrder(getAccessToken, orderId) {
    const response = await apiRequest(`/orders/${orderId}/assign`, getAccessToken, {
      method: 'PUT',
    });
    return response.data;
  },

  /**
   * Review order (accept or reject)
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @param {Object} data - Review data
   * @param {string} data.action - Either 'accept' or 'reject'
   * @param {number} [data.price] - Price (required if action is 'accept')
   * @param {string} [data.feedback] - Feedback/rejection reason (required if action is 'reject')
   * @returns {Promise<import('../types').Order>}
   */
  async reviewOrder(getAccessToken, orderId, data) {
    const response = await apiRequest(`/orders/${orderId}/review`, getAccessToken, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Update order status
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @param {string} status - New status ('in_production', 'shipped', or 'delivered')
   * @returns {Promise<import('../types').Order>}
   */
  async updateOrderStatus(getAccessToken, orderId, status) {
    const response = await apiRequest(`/orders/${orderId}/status`, getAccessToken, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    return response.data;
  },

  /**
   * Send a message on an order
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @param {Object} data - Message data
   * @param {string} data.text - The message text
   * @returns {Promise<import('../types').Message>}
   */
  async sendMessage(getAccessToken, orderId, data) {
    const response = await apiRequest(`/orders/${orderId}/messages`, getAccessToken, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * List messages for an order
   * @param {Function} getAccessToken - Function to get Auth0 access token
   * @param {number} orderId - Order ID
   * @returns {Promise<import('../types').Message[]>}
   */
  async listMessages(getAccessToken, orderId) {
    const response = await apiRequest(`/orders/${orderId}/messages`, getAccessToken);
    return response.data;
  },

  /**
   * Get image URL for an uploaded order image
   * @param {string} imagePath - Image filename (e.g., "21_design.png")
   * @returns {string} Full URL to the image
   */
  getImageUrl(imagePath) {
    if (!imagePath) return null;
    return `${API_BASE_URL}/uploads/${imagePath}`;
  },

  /**
   * Health check
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async healthCheck() {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  },

  /**
   * Database status check
   * @returns {Promise<{success: boolean, message: string, tables: string[]}>}
   */
  async databaseStatus() {
    const response = await fetch(`${API_BASE_URL}/database/status`);
    return response.json();
  },
};
