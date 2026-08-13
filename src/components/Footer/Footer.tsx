import styles from './Footer.module.scss';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p className={styles.text}>
          © 2026 All rights reserved.
        </p>
      </div>
    </footer>
  );
}
