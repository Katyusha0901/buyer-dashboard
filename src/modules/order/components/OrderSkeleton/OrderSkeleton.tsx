import { Skeleton } from '../../../../shared/ui/Skeleton/Skeleton'
import styles from './OrderSkeleton.module.css'

export function OrderSkeleton() {
  return (
    <div className={styles.layout}>
      <div className={styles.panel}>
        <p className={styles.status} role="status">
          Загружаем заявку
        </p>
        <div className={styles.progress}>
          <Skeleton className={styles.circle} />
          <Skeleton className={styles.line} />
        </div>
        <Skeleton className={styles.line} />
        <Skeleton className={styles.short} />
      </div>
      <div className={styles.panel}>
        <Skeleton className={styles.short} />
        <Skeleton className={styles.amount} />
        <Skeleton className={styles.line} />
      </div>
      <div className={styles.panel}>
        <Skeleton className={styles.short} />
        {[1, 2, 3].map((row) => (
          <div key={row} className={styles.row}>
            <Skeleton className={styles.line} />
            <Skeleton className={styles.short} />
          </div>
        ))}
      </div>
    </div>
  )
}
