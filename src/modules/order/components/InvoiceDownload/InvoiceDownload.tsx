import { Download, Info } from 'lucide-react'
import type { Invoice } from '../../types'
import styles from './InvoiceDownload.module.css'

export function InvoiceDownload({ invoice }: { invoice: Invoice | null }) {
  if (!invoice) {
    return (
      <div className={styles.unavailable}>
        <strong>Счёт ещё не готов</strong>
        <small>Скачать его можно будет, когда подготовим предложение.</small>
      </div>
    )
  }

  const href = import.meta.env.BASE_URL + invoice.url.replace(/^\/+/, '')

  return (
    <div className={styles.invoice}>
      <a
        className={styles.download}
        href={href}
        download={invoice.filename}
        title={`Счёт № ${invoice.number}`}
      >
        <Download size={20} aria-hidden="true" />
        Скачать счёт <span>PDF</span>
      </a>
      <p className={styles.note}>
        <Info size={15} aria-hidden="true" />
        Учебный счёт, не для оплаты
      </p>
    </div>
  )
}
