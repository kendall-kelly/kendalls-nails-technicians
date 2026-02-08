import { useState } from 'react';
import styles from './MessageForm.module.css';

/**
 * MessageForm component for sending messages on an order
 * @param {Object} props
 * @param {Function} props.onSubmit - Callback when message is submitted with message text
 * @param {boolean} props.isSubmitting - Whether the form is currently submitting
 * @param {string} props.error - Error message to display
 */
export default function MessageForm({ onSubmit, isSubmitting, error }) {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim()) {
      return;
    }

    // Call the onSubmit callback
    await onSubmit(text);

    // Clear the input on successful submission
    setText('');
  };

  const handleKeyPress = (e) => {
    // Submit on Cmd/Ctrl+Enter
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.messageForm}>
      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}

      <div className={styles.inputWrapper}>
        <textarea
          className={styles.textarea}
          placeholder="Type your message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isSubmitting}
          rows={3}
          required
        />
      </div>

      <div className={styles.formFooter}>
        <span className={styles.hint}>
          Press Cmd/Ctrl+Enter to send
        </span>
        <button
          type="submit"
          className={styles.sendButton}
          disabled={isSubmitting || !text.trim()}
        >
          {isSubmitting ? 'Sending...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
