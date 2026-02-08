import { useEffect, useRef } from 'react';
import styles from './MessageList.module.css';

/**
 * MessageList component displays a conversation thread for an order
 * @param {Object} props
 * @param {import('../types').Message[]} props.messages - Array of messages to display
 * @param {number} props.currentUserId - ID of the currently logged-in user
 * @param {boolean} props.loading - Whether messages are loading
 */
export default function MessageList({ messages, currentUserId, loading }) {
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    // If less than 24 hours, show time only
    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }

    // Otherwise show date and time
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className={styles.messageList}>
        <div className={styles.loadingState}>Loading messages...</div>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className={styles.messageList}>
        <div className={styles.emptyState}>
          <p>No messages yet. Start the conversation!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.messageList}>
      {messages.map((message) => {
        const isOwnMessage = message.sender_id === currentUserId;
        const messageClass = isOwnMessage
          ? `${styles.message} ${styles.ownMessage}`
          : styles.message;

        return (
          <div key={message.id} className={messageClass}>
            <div className={styles.messageHeader}>
              <span className={styles.senderName}>
                {message.sender.name}
                {message.sender.role === 'technician' && (
                  <span className={styles.roleBadge}>Technician</span>
                )}
              </span>
              <span className={styles.timestamp}>
                {formatDate(message.created_at)}
              </span>
            </div>
            <div className={styles.messageBody}>
              {message.text}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
