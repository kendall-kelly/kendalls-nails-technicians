import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { api, ApiError } from '../services/api';
import Modal from '../components/Modal';
import MessageList from '../components/MessageList';
import MessageForm from '../components/MessageForm';
import styles from './OrderDetail.module.css';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();

  const [order, setOrder] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Form states
  const [price, setPrice] = useState('');
  const [priceError, setPriceError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');

  // Action states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Message states
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageError, setMessageError] = useState(null);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Fetch current user profile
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

  // Fetch messages when order is loaded and user has permission
  useEffect(() => {
    async function fetchMessages() {
      if (!order || !currentUser) return;

      // Only fetch messages if the user has permission to view the order
      // (customer owns it or technician is assigned)
      const canViewMessages =
        (currentUser.role === 'customer' && order.customer_id === currentUser.id) ||
        (currentUser.role === 'technician' && order.technician_id === currentUser.id);

      if (!canViewMessages) return;

      try {
        setMessagesLoading(true);
        setMessageError(null);

        const messageData = await api.listMessages(getAccessTokenSilently, id);
        setMessages(messageData);
      } catch (err) {
        if (err instanceof ApiError) {
          // Don't show error for permission issues - user just can't message yet
          if (err.status !== 403) {
            setMessageError(err.message);
          }
        } else {
          setMessageError('Failed to load messages');
        }
      } finally {
        setMessagesLoading(false);
      }
    }

    fetchMessages();
  }, [order, currentUser, id, getAccessTokenSilently]);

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

  // Open accept modal
  const handleOpenAcceptModal = () => {
    setPrice('');
    setPriceError('');
    setActionError(null);
    setSuccessMessage(null);
    setShowAcceptModal(true);
  };

  // Open reject modal
  const handleOpenRejectModal = () => {
    setRejectionReason('');
    setRejectionError('');
    setActionError(null);
    setSuccessMessage(null);
    setShowRejectModal(true);
  };

  // Close modals
  const closeModals = () => {
    setShowAcceptModal(false);
    setShowRejectModal(false);
    setPriceError('');
    setRejectionError('');
  };

  // Validate price
  const validatePrice = (value) => {
    const numValue = parseFloat(value);
    if (!value || value.trim() === '') {
      return 'Price is required';
    }
    if (isNaN(numValue)) {
      return 'Price must be a valid number';
    }
    if (numValue <= 0) {
      return 'Price must be greater than 0';
    }
    if (numValue > 10000) {
      return 'Price seems unusually high. Please verify.';
    }
    return '';
  };

  // Validate rejection reason
  const validateRejectionReason = (value) => {
    if (!value || value.trim() === '') {
      return 'Rejection reason is required';
    }
    if (value.trim().length < 10) {
      return 'Please provide a more detailed reason (at least 10 characters)';
    }
    return '';
  };

  // Handle accept order
  const handleAcceptOrder = async (e) => {
    e.preventDefault();

    // Validate price
    const error = validatePrice(price);
    if (error) {
      setPriceError(error);
      return;
    }

    try {
      setIsSubmitting(true);
      setActionError(null);

      // Call API to accept order
      const updatedOrder = await api.reviewOrder(
        getAccessTokenSilently,
        id,
        {
          action: 'accept',
          price: parseFloat(price)
        }
      );

      // Update the order state
      setOrder(updatedOrder);

      // Show success message
      setSuccessMessage('Order accepted successfully!');

      // Close modal
      closeModals();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Failed to accept order. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle reject order
  const handleRejectOrder = async (e) => {
    e.preventDefault();

    // Validate rejection reason
    const error = validateRejectionReason(rejectionReason);
    if (error) {
      setRejectionError(error);
      return;
    }

    try {
      setIsSubmitting(true);
      setActionError(null);

      // Call API to reject order
      const updatedOrder = await api.reviewOrder(
        getAccessTokenSilently,
        id,
        {
          action: 'reject',
          feedback: rejectionReason.trim()
        }
      );

      // Update the order state
      setOrder(updatedOrder);

      // Show success message
      setSuccessMessage('Order rejected successfully.');

      // Close modal
      closeModals();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Failed to reject order. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get valid next status based on current status
  const getNextStatus = (currentStatus) => {
    const transitions = {
      'accepted': 'in_production',
      'in_production': 'shipped',
      'shipped': 'delivered'
    };
    return transitions[currentStatus] || null;
  };

  // Get display text for status
  const getStatusDisplayText = (status) => {
    const displayTexts = {
      'in_production': 'In Production',
      'shipped': 'Shipped',
      'delivered': 'Delivered'
    };
    return displayTexts[status] || status.replace('_', ' ');
  };

  // Handle status update
  const handleStatusUpdate = async () => {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;

    try {
      setIsUpdatingStatus(true);
      setActionError(null);

      // Call API to update status
      const updatedOrder = await api.updateOrderStatus(
        getAccessTokenSilently,
        id,
        nextStatus
      );

      // Update the order state
      setOrder(updatedOrder);

      // Show success message
      setSuccessMessage(`Order status updated to ${getStatusDisplayText(nextStatus)}`);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Failed to update order status. Please try again.');
      }
      // Clear error after 5 seconds
      setTimeout(() => setActionError(null), 5000);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Handle sending a message
  const handleSendMessage = async (text) => {
    try {
      setIsSendingMessage(true);
      setMessageError(null);

      // Call API to send message
      const newMessage = await api.sendMessage(
        getAccessTokenSilently,
        id,
        { text: text.trim() }
      );

      // Add new message to the list
      setMessages([...messages, newMessage]);

      // Show success message briefly
      setSuccessMessage('Message sent successfully');
      setTimeout(() => setSuccessMessage(null), 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setMessageError(err.message);
      } else {
        setMessageError('Failed to send message. Please try again.');
      }
      // Clear error after 5 seconds
      setTimeout(() => setMessageError(null), 5000);
    } finally {
      setIsSendingMessage(false);
    }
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

  // Check if order can be reviewed (only submitted orders assigned to current user)
  const canReview = order.status === 'submitted' &&
                    currentUser &&
                    order.technician_id === currentUser.id;

  // Check if order status can be updated (order must be assigned to current user and have a valid next status)
  const canUpdateStatus = currentUser &&
                          order.technician_id === currentUser.id &&
                          getNextStatus(order.status) !== null;

  const nextStatus = getNextStatus(order.status);

  return (
    <div className={styles.orderDetailContainer}>
      {/* Success Message */}
      {successMessage && (
        <div className={styles.successMessage}>
          <p>{successMessage}</p>
        </div>
      )}

      {/* Error Message */}
      {actionError && (
        <div className={styles.errorMessage}>
          <p>{actionError}</p>
        </div>
      )}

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

      {/* Action Buttons for Submitted Orders */}
      {canReview && (
        <div className={styles.actionButtons}>
          <button
            className={styles.acceptButton}
            onClick={handleOpenAcceptModal}
          >
            Accept Order
          </button>
          <button
            className={styles.rejectButton}
            onClick={handleOpenRejectModal}
          >
            Reject Order
          </button>
        </div>
      )}

      {/* Status Update Controls */}
      {canUpdateStatus && (
        <div className={styles.statusUpdateSection}>
          <h3 className={styles.statusUpdateTitle}>Update Order Status</h3>
          <div className={styles.statusUpdateControls}>
            <div className={styles.statusTransition}>
              <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                {getStatusDisplayText(order.status)}
              </span>
              <span className={styles.arrow}>→</span>
              <span className={`${styles.statusBadge} ${getStatusClass(nextStatus)}`}>
                {getStatusDisplayText(nextStatus)}
              </span>
            </div>
            <button
              className={styles.updateStatusButton}
              onClick={handleStatusUpdate}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? 'Updating...' : `Move to ${getStatusDisplayText(nextStatus)}`}
            </button>
          </div>
        </div>
      )}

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
                onError={(e) => {
                  // Hide broken image and show placeholder instead
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div class="${styles.imagePlaceholder}">
                      <svg class="${styles.placeholderIcon}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p class="${styles.placeholderText}">Image not available</p>
                    </div>
                  `;
                }}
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
              <p className={styles.placeholderText}>No image uploaded</p>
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
        {order.status === 'rejected' && order.feedback && (
          <div className={styles.rejectionSection}>
            <label className={styles.detailLabel}>Rejection Reason</label>
            <p className={styles.rejectionReason}>{order.feedback}</p>
          </div>
        )}
      </div>

      {/* Messages Section - Only show if technician is assigned */}
      {currentUser && order.technician_id && (
        (currentUser.role === 'technician' && order.technician_id === currentUser.id) ||
        (currentUser.role === 'customer' && order.customer_id === currentUser.id)
      ) && (
        <div className={styles.messagesCard}>
          <h2 className={styles.sectionTitle}>Conversation</h2>
          <p className={styles.messagesDescription}>
            Communicate with the {currentUser.role === 'technician' ? 'customer' : 'technician'} about this order
          </p>

          <MessageList
            messages={messages}
            currentUserId={currentUser.id}
            loading={messagesLoading}
          />

          <div className={styles.messageFormWrapper}>
            <MessageForm
              onSubmit={handleSendMessage}
              isSubmitting={isSendingMessage}
              error={messageError}
            />
          </div>
        </div>
      )}

      {/* Accept Order Modal */}
      <Modal
        isOpen={showAcceptModal}
        onClose={closeModals}
        title="Accept Order"
      >
        <form onSubmit={handleAcceptOrder}>
          <div className={styles.formGroup}>
            <label htmlFor="price" className={styles.formLabel}>
              Set Price (USD)
            </label>
            <p className={styles.formHelp}>
              Set the final price for this order. Consider the base price and complexity of the design.
            </p>
            <input
              type="number"
              id="price"
              className={styles.formInput}
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setPriceError('');
              }}
              placeholder="0.00"
              step="0.01"
              min="0"
              disabled={isSubmitting}
            />
            {priceError && (
              <p className={styles.fieldError}>{priceError}</p>
            )}
          </div>

          {actionError && (
            <div className={styles.modalError}>
              <p>{actionError}</p>
            </div>
          )}

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={closeModals}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.confirmButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Accepting...' : 'Accept Order'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reject Order Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={closeModals}
        title="Reject Order"
      >
        <form onSubmit={handleRejectOrder}>
          <div className={styles.formGroup}>
            <label htmlFor="rejectionReason" className={styles.formLabel}>
              Rejection Reason
            </label>
            <p className={styles.formHelp}>
              Please provide a clear reason for rejecting this order. This will be shared with the customer.
            </p>
            <textarea
              id="rejectionReason"
              className={styles.formTextarea}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                setRejectionError('');
              }}
              placeholder="Enter the reason for rejection..."
              rows={5}
              disabled={isSubmitting}
            />
            {rejectionError && (
              <p className={styles.fieldError}>{rejectionError}</p>
            )}
          </div>

          {actionError && (
            <div className={styles.modalError}>
              <p>{actionError}</p>
            </div>
          )}

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={closeModals}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.confirmButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Rejecting...' : 'Reject Order'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
