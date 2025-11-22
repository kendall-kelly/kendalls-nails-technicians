import styles from './Dashboard.module.css';

export default function Orders() {
  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Orders</h1>

      <div className={styles.placeholder}>
        <h2 className={styles.placeholderTitle}>Orders View Coming Soon</h2>
        <p className={styles.placeholderText}>
          View and manage customer orders here.
        </p>
      </div>
    </div>
  );
}
