import { ArrowRight, CircleCheck, Clock3, CornerDownRight, Truck } from 'lucide-react'
import { formatCurrency } from '../../../../shared/utils/formatCurrency'
import type { OrderItemData } from '../../types'
import styles from './OrderItem.module.css'

interface OrderItemProps {
  item: OrderItemData
  mode: 'row' | 'card'
}

export function OrderItem({ item, mode }: OrderItemProps) {
  const matched = item.status === 'matched'
  const quantity = `${item.quantity}\u00a0${item.unit}`
  const price = formatCurrency(item.unitPriceKopecks)
  const total = formatCurrency(item.lineTotalKopecks)
  const eta = item.shippingEta?.replace(/(\d)-(\d)/, '$1–$2')
  const StatusIcon = matched ? CircleCheck : Clock3
  const status = (
    <span className={styles.status}>
      <StatusIcon size={15} aria-hidden="true" />
      {matched ? 'Подобрано' : 'Ожидает подбора'}
    </span>
  )
  const request = (
    <div className={styles.request}>
      <span className={styles.caption}>Запрошенный товар</span>
      {item.clientName}
    </div>
  )
  const offer = matched ? (
    <>
      <span className={styles.caption}>
        <CornerDownRight size={16} aria-hidden="true" />
        Предложенный товар
      </span>
      <strong>{item.supplierName}</strong>
      <div className={styles.meta}>
        {mode === 'row' && status}
        <small>Арт. {item.supplierSku}</small>
      </div>
    </>
  ) : (
    <>
      {mode === 'row' && status}
      <p className={styles.reason}>Подбираем подходящий товар. Цена и срок отгрузки уточняются.</p>
    </>
  )

  if (mode === 'card') {
    return (
      <article className={styles.card} data-status={item.status} aria-label={`Позиция ${item.id}`}>
        <div className={styles.top}>
          <small>Позиция {item.id}</small>
          {status}
        </div>
        {request}
        {offer}
        <dl className={styles.costs}>
          <div>
            <dt>Кол-во</dt>
            <dd>{quantity}</dd>
          </div>
          <div>
            <dt>Цена</dt>
            <dd>{price}</dd>
          </div>
          <div>
            <dt>Сумма</dt>
            <dd>
              <b>{total}</b>
            </dd>
          </div>
        </dl>
        <div className={styles.shipping}>
          <Truck size={16} aria-hidden="true" />
          {eta ? `Отгрузка через ${eta}` : 'Срок отгрузки уточняется'}
        </div>
      </article>
    )
  }

  return (
    <tr className={styles.row} data-status={item.status}>
      <td>{item.id}</td>
      <td className={styles.original}>{item.clientName}</td>
      <td className={styles.offer}>
        <ArrowRight className={styles.arrow} size={16} aria-hidden="true" />
        {request}
        {offer}
      </td>
      <td className={styles.number}>{quantity}</td>
      <td className={styles.number}>{price}</td>
      <td className={styles.number}>
        <b>{total}</b>
      </td>
      <td>{eta?.replace(/ после оплаты$/, '') ?? 'Уточняется'}</td>
    </tr>
  )
}
