import type { ReactNode } from 'react';
import styles from './StateViews.module.scss';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.state} role="status">
      <div className={styles.stateIcon} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 7l9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className={styles.stateTitle}>{title}</h2>
      {description && <p className={styles.stateDescription}>{description}</p>}
      {action}
    </div>
  );
}
