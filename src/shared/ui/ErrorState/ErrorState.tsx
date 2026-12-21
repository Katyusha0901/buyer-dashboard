import { FileWarning, RefreshCw } from 'lucide-react'
import styles from './ErrorState.module.css'

interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.card}>
      <div role="alert">
        <FileWarning className={styles.icon} aria-hidden="true" />
        <h1 className={styles.title}>{message}</h1>
        <p className={styles.description}>Попробуйте загрузить данные ещё раз.</p>
      </div>
      <button type="button" className={styles.retry} onClick={onRetry}>
        <RefreshCw size={17} aria-hidden="true" />
        Повторить
      </button>
    </div>
  )
}
