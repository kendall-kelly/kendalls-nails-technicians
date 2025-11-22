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
    healthCheck: () => api.healthCheck(),
    databaseStatus: () => api.databaseStatus(),
  };
}
