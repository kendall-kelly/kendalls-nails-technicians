import styles from './Dashboard.module.css';

export default function Dashboard() {
  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Dashboard</h1>

      <div className={styles.welcome}>
        <p className={styles.welcomeText}>
          Welcome to the Kendall's Nails Technician Portal!
        </p>
        <p className={styles.welcomeText}>
          This portal allows you to manage custom nail design orders, communicate with customers,
          and track your work through the production process.
        </p>
      </div>

      <div className={styles.placeholder}>
        <h2 className={styles.placeholderTitle}>Dashboard Coming Soon</h2>
        <p className={styles.placeholderText}>
          Order statistics and quick actions will be displayed here.
        </p>
      </div>
    </div>
  );
}
