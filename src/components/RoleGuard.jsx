import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { api, ApiError } from '../services/api';
import styles from './RoleGuard.module.css';

export default function RoleGuard({ children }) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [roleError, setRoleError] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    async function checkUserRole() {
      try {
        setLoading(true);
        setError(null);
        setRoleError(false);

        const profile = await api.getMe(getAccessTokenSilently);

        // Check if user has technician role
        if (profile.role !== 'technician') {
          setRoleError(true);
          setLoading(false);
          return;
        }

        // User is authorized, will render the app
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.code === 'USER_NOT_FOUND') {
            try {
              const newUser = await api.createUser(getAccessTokenSilently);

              // Check if newly created user has technician role
              if (newUser.role !== 'technician') {
                setRoleError(true);
                setLoading(false);
                return;
              }

              // User is authorized, will render the app
            } catch (createErr) {
              setError(createErr instanceof ApiError ? createErr.message : 'Failed to create user profile');
            }
          } else {
            setError(err.message);
          }
        } else {
          setError('Failed to load user profile');
        }
      } finally {
        setLoading(false);
      }
    }

    checkUserRole();
  }, [getAccessTokenSilently, isAuthenticated]);

  // Show loading state
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.loading}>
            <p>Verifying your access...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show access denied for non-technicians
  if (roleError) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>Kendall's Nails</h1>
          <h2 className={styles.subtitle}>Technician Portal</h2>

          <div className={styles.accessDenied}>
            <h3 className={styles.accessDeniedTitle}>Access Denied</h3>
            <p className={styles.accessDeniedText}>
              This application is only accessible to technicians.
              Your account does not have the required permissions.
            </p>
            <p className={styles.accessDeniedText}>
              If you believe this is an error, please contact support.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>Kendall's Nails</h1>
          <h2 className={styles.subtitle}>Technician Portal</h2>

          <div className={styles.error}>
            <p>Error: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  // User is authorized - render the app
  return children;
}
