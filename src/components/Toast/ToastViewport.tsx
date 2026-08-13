'use client';

import { useToast } from '@/lib/context/toast-context';
import styles from './ToastViewport.module.scss';
import clsx from 'clsx';

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className={styles.viewport} aria-live="polite" role="status">
      {toasts.map((toast) => (
        <div key={toast.id} className={clsx(styles.toast, styles[toast.tone])}>
          <p className={styles.text}>{toast.text}</p>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
