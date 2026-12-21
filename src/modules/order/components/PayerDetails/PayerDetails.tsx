import { X } from 'lucide-react'
import type { MouseEvent, RefObject } from 'react'
import type { Payer } from '../../types'
import styles from './PayerDetails.module.css'

interface PayerDetailsProps {
  payer: Payer
  dialogRef: RefObject<HTMLDialogElement | null>
}

function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget
  if (event.target !== dialog) return

  const { left, right, top, bottom } = dialog.getBoundingClientRect()
  const { clientX, clientY } = event
  if (clientX < left || clientX > right || clientY < top || clientY > bottom) {
    dialog.close()
  }
}

export function PayerDetails({ payer, dialogRef }: PayerDetailsProps) {
  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="payer-title"
      onClick={closeOnBackdrop}
    >
      <div className={styles.heading}>
        <h2 id="payer-title">Реквизиты плательщика</h2>
        <button
          type="button"
          aria-label="Закрыть"
          className={styles.close}
          onClick={() => dialogRef.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <h3>{payer.name}</h3>
      <dl>
        <div>
          <dt>ИНН</dt>
          <dd>{payer.inn}</dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd>{payer.kpp}</dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Эл. почта</dt>
          <dd>{payer.email}</dd>
        </div>
      </dl>
      <small>{payer.note}</small>
    </dialog>
  )
}
