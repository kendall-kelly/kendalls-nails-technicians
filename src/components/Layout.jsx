import { Link, NavLink } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import LoginButton from './LoginButton';
import LogoutButton from './LogoutButton';
import RoleGuard from './RoleGuard';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  const { isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return (
      <div className={styles.layout}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingText}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={styles.layout}>
        <div className={styles.loginContainer}>
          <div className={styles.loginCard}>
            <h1 className={styles.loginTitle}>Kendall's Nails</h1>
            <h2 className={styles.loginSubtitle}>Technician Portal</h2>
            <p className={styles.loginText}>Please sign in to access the portal</p>
            <LoginButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <RoleGuard>
      <div className={styles.layout}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <Link to="/" className={styles.logo}>
              Kendall's Nails - Technician Portal
            </Link>
            <nav>
              <ul className={styles.nav}>
                <li>
                  <NavLink
                    to="/"
                    className={({ isActive }) =>
                      isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
                    }
                    end
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/orders"
                    className={({ isActive }) =>
                      isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
                    }
                  >
                    Orders
                  </NavLink>
                </li>
                <li>
                  <LogoutButton className={styles.logoutButton} />
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main className={styles.main}>
          {children}
        </main>

        <footer className={styles.footer}>
          <p>&copy; {new Date().getFullYear()} Kendall's Nails. All rights reserved.</p>
        </footer>
      </div>
    </RoleGuard>
  );
}
