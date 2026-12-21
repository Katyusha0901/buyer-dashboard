import styles from './App.module.css'
import logo from './logo.svg'

export function App() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img className={styles.logo} src={logo} width="32" height="34" alt="" />
          <span>СнабПро</span>
          <span className={styles.caption}>Кабинет покупателя</span>
        </div>
      </header>
      <main />
    </>
  )
}
