import { useState } from 'react'
import { formatCurrency } from '../../../../shared/utils/formatCurrency'
import type { OrderItemData, OrderSummaryData } from '../../types'
import { OrderItem } from '../OrderItem/OrderItem'
import styles from './OrderItems.module.css'

interface OrderItemsProps {
  items: readonly OrderItemData[]
  summary: OrderSummaryData
}

type Filter = 'all' | OrderItemData['status']

export function OrderItems({ items, summary }: OrderItemsProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const { totalCount, matchedCount, pendingCount, totalKopecks } = summary
  const filters = [
    { id: 'all', label: 'Все', count: totalCount },
    { id: 'matched', label: 'Подобраны', count: matchedCount },
    { id: 'pending', label: 'Ожидают', count: pendingCount },
  ] as const
  const visible = filter === 'all' ? items : items.filter((item) => item.status === filter)

  return (
    <section className={styles.list} aria-labelledby="items-title">
      <div className={styles.tools}>
        <h2 id="items-title">Позиции заявки</h2>
        {items.length > 0 && (
          <div role="group" aria-label="Фильтр позиций" className={styles.filters}>
            {filters.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label} <span>{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {visible.length > 0 ? (
        <>
          <table className={styles.table} aria-labelledby="items-title">
            <thead>
              <tr>
                <th scope="col">№</th>
                <th scope="col" className={styles.request}>
                  Запрошенный товар
                </th>
                <th scope="col" className={styles.offer}>
                  <span>Предложенный товар</span>
                  <span>Товары</span>
                </th>
                <th scope="col" className={styles.quantity}>
                  Кол-во
                </th>
                <th scope="col" className={styles.money}>
                  Цена
                </th>
                <th scope="col" className={styles.money}>
                  Сумма
                </th>
                <th scope="col">
                  Отгрузка <small>после оплаты</small>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <OrderItem key={item.id} item={item} mode="row" />
              ))}
            </tbody>
          </table>
          <div className={styles.cards}>
            {visible.map((item) => (
              <OrderItem key={item.id} item={item} mode="card" />
            ))}
          </div>
        </>
      ) : (
        <p className={styles.empty} role="status">
          {items.length === 0
            ? 'В заявке пока нет позиций'
            : filter === 'matched'
              ? 'Подобранных товаров пока нет'
              : 'Все товары подобраны'}
        </p>
      )}
      {items.length > 0 && (
        <div className={styles.footer}>
          <span>
            Подобрано {matchedCount} из&nbsp;{totalCount} · Ожидают подбора {pendingCount}
          </span>
          <strong>
            {totalKopecks === null
              ? 'Стоимость ещё не рассчитана'
              : `По всей заявке · ${formatCurrency(totalKopecks)}`}
          </strong>
        </div>
      )}
    </section>
  )
}
