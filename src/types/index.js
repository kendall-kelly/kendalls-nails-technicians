/**
 * Type definitions based on OpenAPI schema
 * These are JSDoc type definitions for better IDE support
 */

/**
 * @typedef {'customer' | 'technician'} UserRole
 */

/**
 * @typedef {Object} User
 * @property {number} id - User ID
 * @property {string} auth0_id - Auth0 user ID from the 'sub' claim
 * @property {string} name - User's full name
 * @property {string} email - User's email address
 * @property {UserRole} role - User role (customer or technician)
 * @property {string} created_at - ISO 8601 date-time string
 * @property {string} updated_at - ISO 8601 date-time string
 */

/**
 * @typedef {'submitted' | 'accepted' | 'rejected' | 'in_production' | 'shipped' | 'delivered'} OrderStatus
 */

/**
 * @typedef {Object} Order
 * @property {number} id - Order ID
 * @property {string} description - Order description
 * @property {number} quantity - Number of items
 * @property {OrderStatus} status - Current order status
 * @property {number|null} price - Price set when order is accepted
 * @property {string|null} feedback - Rejection reason or feedback
 * @property {string|null} image_path - Filename of uploaded design image (PNG only)
 * @property {string|null} image_url - Full URL to the uploaded design image
 * @property {number} customer_id - Customer user ID
 * @property {User} customer - Customer user object
 * @property {number|null} technician_id - Assigned technician ID
 * @property {User|null} technician - Assigned technician user object
 * @property {string} created_at - ISO 8601 date-time string
 * @property {string} updated_at - ISO 8601 date-time string
 */

/**
 * @typedef {Object} Message
 * @property {number} id - Message ID
 * @property {number} order_id - Order this message belongs to
 * @property {number} sender_id - User ID of the message sender
 * @property {User} sender - Full user object of the message sender
 * @property {string} text - The message content
 * @property {string} created_at - ISO 8601 date-time string
 * @property {string} updated_at - ISO 8601 date-time string
 */

/**
 * @typedef {Object} PaginationInfo
 * @property {number} page - Current page number
 * @property {number} limit - Items per page
 * @property {number} total - Total number of items
 * @property {number} totalPages - Total number of pages
 */

/**
 * @typedef {Object} ApiError
 * @property {string} code - Error code
 * @property {string} message - Human-readable error message
 * @property {Object} [details] - Optional field errors or additional details
 */

/**
 * @typedef {Object} ErrorResponse
 * @property {false} success - Always false for errors
 * @property {ApiError} error - Error details
 */

/**
 * @typedef {Object} SuccessResponse
 * @property {true} success - Always true for successful responses
 * @property {*} data - Response data
 * @property {PaginationInfo} [pagination] - Pagination info for list endpoints
 */

export {};
