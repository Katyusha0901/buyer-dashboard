import { useState } from 'react'
import {
  createOrderScenario,
  initialScenario,
  ScenarioSwitcher,
  type ScenarioId,
} from '../modules/demo'
import { calculateOrderSummary, OrderSkeleton, orderStatuses, useOrder } from '../modules/order'
import { ErrorState } from '../shared/ui/ErrorState/ErrorState'
import { formatCurrency } from '../shared/utils/formatCurrency'
import styles from './App.module.css'
import logo from './logo.svg'

export function App() {
  const { state, retry } = useOrder()
  const [scenario, setScenario] = useState<ScenarioId>(initialScenario)

  const order = state.status === 'success' ? createOrderScenario(state.data, scenario) : null
  const summary = order ? calculateOrderSummary(order.items) : null

  return (
    <>
      {order && <ScenarioSwitcher value={scenario} onChange={setScenario} />}
      <header className={styles.header}>
        <div className={styles.brand}>
          <img className={styles.logo} src={logo} width="32" height="34" alt="" />
          <span>СнабПро</span>
          <span className={styles.caption}>Кабинет покупателя</span>
        </div>
      </header>
      <main className={styles.main}>
        {state.status === 'loading' && <OrderSkeleton />}
        {state.status === 'error' && <ErrorState message={state.message} onRetry={retry} />}
        {order && summary && (
          <section className={styles.overview} aria-labelledby="order-title">
            <div className={styles.heading}>
              <h1 id="order-title" className={styles.title}>
                Заявка № {order.number}
              </h1>
              <p className={styles.stage} aria-live="polite">
                {orderStatuses[order.stage].label}
              </p>
            </div>
            <dl className={styles.metrics}>
              <div>
                <dt>Подобрано</dt>
                <dd>
                  {summary.matchedCount} из {summary.totalCount}
                </dd>
              </div>
              <div>
                <dt>Ожидают подбора</dt>
                <dd>{summary.pendingCount}</dd>
              </div>
              <div>
                <dt>Доля подобранных позиций</dt>
                <dd>{summary.matchedPercentage}%</dd>
              </div>
              <div>
                <dt>Предварительная сумма</dt>
                <dd>
                  {summary.totalKopecks === null
                    ? 'Ещё не рассчитана'
                    : formatCurrency(summary.totalKopecks)}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </main>
    </>
  )
}
