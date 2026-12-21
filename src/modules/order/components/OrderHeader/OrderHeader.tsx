import { Building2, ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import logo from '../../../../shared/assets/logo.svg'
import type { Payer } from '../../types'
import { PayerDetails } from '../PayerDetails/PayerDetails'
import styles from './OrderHeader.module.css'

export function OrderHeader({ payer }: { payer: Payer | null }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <div className={styles.brand}>
          <img className={styles.logo} src={logo} width="32" height="34" alt="" />
          <span>СнабПро</span>
          <span className={styles.caption}>Кабинет покупателя</span>
        </div>
        {payer && (
          <>
            <button
              type="button"
              className={styles.company}
              aria-haspopup="dialog"
              aria-label={`Реквизиты плательщика, ${payer.name}`}
              onClick={(event) => {
                event.currentTarget.focus()
                dialogRef.current?.showModal()
              }}
            >
              <span className={styles.icon}>
                <Building2 size={18} aria-hidden="true" />
              </span>
              <span className={styles.name}>{payer.name}</span>
              <span className={styles.short}>Реквизиты</span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            <PayerDetails payer={payer} dialogRef={dialogRef} />
          </>
        )}
      </div>
    </header>
  )
}
