import { OrderSkeleton, useOrder } from '../modules/order'
import { ErrorState } from '../shared/ui/ErrorState/ErrorState'
import styles from './App.module.css'
import logo from './logo.svg'

export function App() {
  const { state, retry } = useOrder()

  return (
    <>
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
        {state.status === 'success' && (
          <h1 className={styles.title}>Заявка № {state.data.number}</h1>
        )}
      </main>
    </>
  )
}
