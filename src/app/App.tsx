import { useState } from 'react'
import {
  createOrderScenario,
  initialScenario,
  ScenarioSwitcher,
  type ScenarioId,
} from '../modules/demo'
import {
  calculateOrderSummary,
  OrderHeader,
  OrderItems,
  OrderProgress,
  OrderSkeleton,
  OrderSummary,
  useOrder,
} from '../modules/order'
import { ErrorState } from '../shared/ui/ErrorState/ErrorState'
import styles from './App.module.css'

export function App() {
  const { state, retry } = useOrder()
  const [scenario, setScenario] = useState<ScenarioId>(initialScenario)

  const order = state.status === 'success' ? createOrderScenario(state.data, scenario) : null
  const summary = order ? calculateOrderSummary(order.items) : null

  return (
    <>
      {order && <ScenarioSwitcher value={scenario} onChange={setScenario} />}
      <div className={styles.cabinet}>
        <div className={styles.page}>
          <OrderHeader payer={order?.payer ?? null} />
          <main className={styles.main}>
            {state.status === 'loading' && <OrderSkeleton />}
            {state.status === 'error' && <ErrorState message={state.message} onRetry={retry} />}
            {order && summary && (
              <div className={styles.layout}>
                <OrderProgress number={order.number} stage={order.stage} summary={summary} />
                <div className={styles.details}>
                  <OrderSummary
                    summary={summary}
                    paymentStatus={order.paymentStatus}
                    invoice={order.invoice}
                  />
                  <OrderItems key={scenario} items={order.items} summary={summary} />
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  )
}
