import { SquarePlay } from 'lucide-react'
import { scenarios } from '../../scenarios/scenarioConfig'
import type { ScenarioId } from '../../types'
import styles from './ScenarioSwitcher.module.css'

interface ScenarioSwitcherProps {
  value: ScenarioId
  onChange: (scenario: ScenarioId) => void
}

export function ScenarioSwitcher({ value, onChange }: ScenarioSwitcherProps) {
  return (
    <nav className={styles.bar} aria-label="Демонстрация прототипа">
      <label className={styles.controls}>
        <span className={styles.caption}>
          <SquarePlay size={17} aria-hidden="true" />
          Демо <span>прототипа</span>
        </span>
        <span className={styles.picker}>
          <select
            aria-label="Демонстрационный сценарий"
            className={styles.select}
            value={value}
            onChange={(event) => {
              const selected = scenarios[event.currentTarget.selectedIndex]
              if (selected) onChange(selected.id)
            }}
          >
            {scenarios.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </span>
      </label>
    </nav>
  )
}
