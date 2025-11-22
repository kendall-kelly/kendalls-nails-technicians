import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../services/api';
import styles from './Orders.module.css';

export default function Orders() {
  const { getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  // State management
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [activeTab, setActiveTab] = useState('available'); // 'available' or 'my-orders'
  const [currentUser, setCurrentUser] = useState(null);
  const [assigningOrderId, setAssigningOrderId] = useState(null);

  const itemsPerPage = 10;

  // Fetch current user profile to get user ID
  useEffect(() => {
    async function fetchUser() {
      try {
        const profile = await api.getMe(getAccessTokenSilently);
        setCurrentUser(profile);
      } catch (err) {
        console.error('Failed to fetch user profile:', err);
      }
    }
    fetchUser();
  }, [getAccessTokenSilently]);

  // Fetch orders when page or tab changes
  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        setError(null);

        const result = await api.getOrders(getAccessTokenSilently, {
          page: currentPage,
          limit: itemsPerPage,
        });

        setOrders(result.data);
        setPagination(result.pagination);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load orders');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [getAccessTokenSilently, currentPage]);

  // Filter orders based on active tab
  const filteredOrders = orders.filter(order => {
    if (activeTab === 'available') {
      // Show unassigned orders (technician_id is null)
      return order.technician_id === null;
    } else {
      // Show orders assigned to current user
      return currentUser && order.technician_id === currentUser.id;
    }
  });

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge class
  const getStatusClass = (status) => {
    return styles[`status-${status.replace('_', '-')}`] || styles.statusDefault;
  };

  // Handle order click
  const handleOrderClick = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page when changing tabs
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= (pagination?.totalPages || 1)) {
      setCurrentPage(newPage);
    }
  };

  // Handle order assignment
  const handleAssignOrder = async (orderId, event) => {
    // Prevent the row click from triggering
    event.stopPropagation();

    try {
      setAssigningOrderId(orderId);
      setError(null);

      // Call the API to assign the order
      await api.assignOrder(getAccessTokenSilently, orderId);

      // Refresh the orders list to reflect the change
      const result = await api.getOrders(getAccessTokenSilently, {
        page: currentPage,
        limit: itemsPerPage,
      });

      setOrders(result.data);
      setPagination(result.pagination);

      // Optionally switch to "My Orders" tab to show the newly assigned order
      setActiveTab('my-orders');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to assign order');
      }
    } finally {
      setAssigningOrderId(null);
    }
  };

  return (
    <div className={styles.ordersContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Orders</h1>
      </div>

      {/* Tab Navigation */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'available' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('available')}
        >
          Available Orders
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'my-orders' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('my-orders')}
        >
          My Orders
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading orders...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className={styles.error}>
          <p>Error: {error}</p>
          <button
            className={styles.retryButton}
            onClick={() => setCurrentPage(1)}
          >
            Retry
          </button>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && (
        <>
          {filteredOrders.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>
                {activeTab === 'available'
                  ? 'No available orders at this time.'
                  : 'You have no assigned orders yet.'}
              </p>
            </div>
          ) : (
            <>
              <div className={styles.ordersTable}>
                <div className={styles.tableHeader}>
                  <div className={styles.columnId}>Order ID</div>
                  <div className={styles.columnCustomer}>Customer</div>
                  <div className={styles.columnDescription}>Description</div>
                  <div className={styles.columnQuantity}>Quantity</div>
                  <div className={styles.columnStatus}>Status</div>
                  <div className={styles.columnDate}>Created</div>
                  {activeTab === 'available' && (
                    <div className={styles.columnActions}>Actions</div>
                  )}
                </div>

                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className={styles.tableRow}
                    onClick={() => handleOrderClick(order.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleOrderClick(order.id);
                    }}
                  >
                    <div className={styles.columnId}>#{order.id}</div>
                    <div className={styles.columnCustomer}>
                      {order.customer?.name || 'Unknown'}
                    </div>
                    <div className={styles.columnDescription}>
                      {order.description.length > 80
                        ? `${order.description.substring(0, 80)}...`
                        : order.description}
                    </div>
                    <div className={styles.columnQuantity}>{order.quantity}</div>
                    <div className={styles.columnStatus}>
                      <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className={styles.columnDate}>
                      {formatDate(order.created_at)}
                    </div>
                    {activeTab === 'available' && (
                      <div className={styles.columnActions}>
                        <button
                          className={styles.assignButton}
                          onClick={(e) => handleAssignOrder(order.id, e)}
                          disabled={assigningOrderId === order.id}
                        >
                          {assigningOrderId === order.id ? 'Assigning...' : 'Assign to Me'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {pagination && pagination.totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    className={styles.pageButton}
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>

                  <div className={styles.pageInfo}>
                    <span>
                      Page {currentPage} of {pagination.totalPages}
                    </span>
                    <span className={styles.totalItems}>
                      ({pagination.total} total orders)
                    </span>
                  </div>

                  <button
                    className={styles.pageButton}
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === pagination.totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
