import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { api, ApiError } from '../services/api';
import styles from './OrderDetail.module.css';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchOrder() {
      try {
        setLoading(true);
        setError(null);

        const orderData = await api.getOrder(getAccessTokenSilently, id);
        setOrder(orderData);
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 404) {
            setError('Order not found');
          } else if (err.status === 403) {
            setError('You do not have permission to view this order');
          } else {
            setError(err.message);
          }
        } else {
          setError('Failed to load order details');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [id, getAccessTokenSilently]);

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge class
  const getStatusClass = (status) => {
    return styles[`status-${status.replace('_', '-')}`] || styles.statusDefault;
  };

  // Handle back button
  const handleBack = () => {
    navigate('/orders');
  };

  // Loading state
  if (loading) {
    return (
      <div className={styles.orderDetailContainer}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={styles.orderDetailContainer}>
        <div className={styles.error}>
          <h2 className={styles.errorTitle}>Error</h2>
          <p className={styles.errorMessage}>{error}</p>
          <button className={styles.backButton} onClick={handleBack}>
            ← Back to Orders
          </button>
        </div>
      </div>
    );
  }

  // No order found (shouldn't happen after error check, but just in case)
  if (!order) {
    return (
      <div className={styles.orderDetailContainer}>
        <div className={styles.error}>
          <h2 className={styles.errorTitle}>Order Not Found</h2>
          <p className={styles.errorMessage}>The requested order could not be found.</p>
          <button className={styles.backButton} onClick={handleBack}>
            ← Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.orderDetailContainer}>
      {/* Header with back button */}
      <div className={styles.header}>
        <button className={styles.backButton} onClick={handleBack}>
          ← Back to Orders
        </button>
        <h1 className={styles.title}>Order #{order.id}</h1>
        <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
          {order.status.replace('_', ' ')}
        </span>
      </div>

      {/* Order Details Card */}
      <div className={styles.detailsCard}>
        <h2 className={styles.sectionTitle}>Order Information</h2>

        <div className={styles.detailsGrid}>
          {/* Customer Information */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Customer</label>
            <p className={styles.detailValue}>
              {order.customer?.name || 'Unknown Customer'}
            </p>
          </div>

          {/* Quantity */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Quantity</label>
            <p className={styles.detailValue}>{order.quantity}</p>
          </div>

          {/* Status */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Status</label>
            <p className={styles.detailValue}>
              <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                {order.status.replace('_', ' ')}
              </span>
            </p>
          </div>

          {/* Price */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Price</label>
            <p className={styles.detailValue}>
              {order.price ? `$${order.price.toFixed(2)}` : 'Not set'}
            </p>
          </div>

          {/* Created Date */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Created</label>
            <p className={styles.detailValue}>{formatDate(order.created_at)}</p>
          </div>

          {/* Updated Date */}
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Last Updated</label>
            <p className={styles.detailValue}>{formatDate(order.updated_at)}</p>
          </div>
        </div>

        {/* Description */}
        <div className={styles.descriptionSection}>
          <label className={styles.detailLabel}>Description</label>
          <p className={styles.description}>{order.description}</p>
        </div>

        {/* Design Image */}
        <div className={styles.imageSection}>
          <label className={styles.detailLabel}>Design Image</label>
          {order.image_url ? (
            <div className={styles.imageContainer}>
              <img
                src={order.image_url}
                alt="Nail design"
                className={styles.designImage}
              />
            </div>
          ) : (
            <div className={styles.imagePlaceholder}>
              <svg
                className={styles.placeholderIcon}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className={styles.placeholderText}>No image available</p>
            </div>
          )}
        </div>

        {/* Technician Info (if assigned) */}
        {order.technician_id && order.technician && (
          <div className={styles.technicianSection}>
            <label className={styles.detailLabel}>Assigned Technician</label>
            <p className={styles.detailValue}>{order.technician.name}</p>
          </div>
        )}

        {/* Rejection Feedback (if rejected) */}
        {order.status === 'rejected' && order.rejection_reason && (
          <div className={styles.rejectionSection}>
            <label className={styles.detailLabel}>Rejection Reason</label>
            <p className={styles.rejectionReason}>{order.rejection_reason}</p>
          </div>
        )}
      </div>
    </div>
  );
}
