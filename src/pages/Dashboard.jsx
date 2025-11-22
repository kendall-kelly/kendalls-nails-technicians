import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { api, ApiError } from '../services/api';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const { getAccessTokenSilently } = useAuth0();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUserProfile() {
      try {
        setLoading(true);
        setError(null);

        const profile = await api.getMe(getAccessTokenSilently);
        setUser(profile);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load user profile');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchUserProfile();
  }, [getAccessTokenSilently]);

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Dashboard</h1>

      {loading && (
        <div className={styles.loading}>
          <p>Loading your profile...</p>
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <p>Error: {error}</p>
        </div>
      )}

      {!loading && !error && user && (
        <>
          <div className={styles.welcome}>
            <h2 className={styles.welcomeTitle}>Welcome back, {user.name}!</h2>
            <div className={styles.profileInfo}>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <p><strong>Member since:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className={styles.placeholder}>
            <h2 className={styles.placeholderTitle}>Dashboard Coming Soon</h2>
            <p className={styles.placeholderText}>
              Order statistics and quick actions will be displayed here.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
