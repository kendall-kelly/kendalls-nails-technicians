import { useAuth0 } from '@auth0/auth0-react';
import { api } from '../services/api';

/**
 * Custom hook for accessing API with Auth0 authentication
 * Provides API methods bound to the current Auth0 token getter
 * @returns {Object} API object with methods
 */
export function useApi() {
  const { getAccessTokenSilently } = useAuth0();

  return {
    getMe: () => api.getMe(getAccessTokenSilently),
    createUser: () => api.createUser(getAccessTokenSilently),
    updateMe: (data) => api.updateMe(getAccessTokenSilently, data),
    getOrders: (params) => api.getOrders(getAccessTokenSilently, params),
    getOrder: (orderId) => api.getOrder(getAccessTokenSilently, orderId),
    assignOrder: (orderId) => api.assignOrder(getAccessTokenSilently, orderId),
    reviewOrder: (orderId, data) => api.reviewOrder(getAccessTokenSilently, orderId, data),
    updateOrderStatus: (orderId, status) => api.updateOrderStatus(getAccessTokenSilently, orderId, status),
    sendMessage: (orderId, data) => api.sendMessage(getAccessTokenSilently, orderId, data),
    listMessages: (orderId) => api.listMessages(getAccessTokenSilently, orderId),
    getImageUrl: (imagePath) => api.getImageUrl(imagePath),
    healthCheck: () => api.healthCheck(),
    databaseStatus: () => api.databaseStatus(),
  };
}
