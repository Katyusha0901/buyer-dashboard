import { Clock3 } from 'lucide-react'
import { formatCurrency } from '../../../../shared/utils/formatCurrency'
import type { Order, OrderSummaryData } from '../../types'
import { InvoiceDownload } from '../InvoiceDownload/InvoiceDownload'
import styles from './OrderSummary.module.css'

interface OrderSummaryProps {
  summary: OrderSummaryData
  paymentStatus: Order['paymentStatus']
  invoice: Order['invoice']
}

function getExplanation({ totalKopecks, pendingCount }: OrderSummaryData) {
  if (totalKopecks === null) return 'Сумма появится, когда мы подберём первые товары.'
  if (pendingCount === 0) return 'Все позиции учтены.'
  return pendingCount === 1
    ? 'Итог может измениться после подбора оставшейся позиции.'
    : 'Итог может измениться после подбора остальных позиций.'
}

export function OrderSummary({ summary, paymentStatus, invoice }: OrderSummaryProps) {
  const { matchedCount, totalCount, totalKopecks } = summary
  const priced = totalKopecks !== null

  return (
    <section className={styles.card} aria-labelledby="summary-title" aria-live="polite">
      <div>
        <div className={styles.heading}>
          <h2 id="summary-title">Предварительная сумма</h2>
          {paymentStatus === 'unpaid' && (
            <span className={styles.unpaid}>
              <Clock3 size={14} aria-hidden="true" />
              Счёт не оплачен
            </span>
          )}
        </div>
        <p className={priced ? styles.amount : styles.empty}>
          {priced ? formatCurrency(totalKopecks) : 'Ещё не рассчитана'}
        </p>
        <div className={styles.description}>
          {priced && (
            <strong>
              Стоимость {matchedCount} из&nbsp;{totalCount} позиций
            </strong>
          )}
          <p>{getExplanation(summary)}</p>
        </div>
      </div>
      <InvoiceDownload invoice={invoice} />
    </section>
  )
}
