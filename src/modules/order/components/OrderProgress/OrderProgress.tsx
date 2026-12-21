import { Check, FileCheck2, Inbox, Minus, Search } from 'lucide-react'
import { orderStatuses } from '../../constants/orderStatuses'
import { useStickyPanel } from '../../hooks/useStickyPanel'
import type { OrderSummaryData, ProcessingStage } from '../../types'
import { formatPendingCount } from '../../utils/formatPendingCount'
import styles from './OrderProgress.module.css'

interface OrderProgressProps {
  number: string
  stage: ProcessingStage
  summary: OrderSummaryData
}

const stages = Object.keys(orderStatuses) as ProcessingStage[]
const stageIcons = { received: Inbox, matching: Search, partial: FileCheck2, complete: Check }

export function OrderProgress({ number, stage, summary }: OrderProgressProps) {
  const { panelRef, fits } = useStickyPanel()
  const currentIndex = stages.indexOf(stage)
  const { matchedPercentage, matchedCount, totalCount, pendingCount } = summary
  const { next } = orderStatuses[stage]

  return (
    <section ref={panelRef} className={styles.panel} data-fits={fits} aria-labelledby="order-title">
      <div>
        <h1 id="order-title" className={styles.title}>
          Заявка № {number}
        </h1>
        <div className={styles.metrics}>
          <div
            className={styles.ring}
            role="progressbar"
            aria-label="Доля подобранных позиций"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={matchedPercentage}
            style={{
              background: `conic-gradient(var(--primary) ${matchedPercentage}%, var(--track) 0)`,
            }}
          >
            <b>{matchedPercentage}%</b>
          </div>
          <div>
            <strong>
              {matchedCount} из&nbsp;{totalCount}
            </strong>
            позиций подобрано
            <small>Осталось подобрать {formatPendingCount(pendingCount)}</small>
          </div>
        </div>
      </div>
      <ol className={styles.steps} aria-label="Этапы обработки заявки">
        {stages.map((id, index) => {
          const current = id === stage
          const done = index < currentIndex
          const Icon = current ? stageIcons[id] : done ? Check : Minus
          return (
            <li
              key={id}
              className={done ? styles.done : current ? styles.current : styles.future}
              aria-current={current ? 'step' : undefined}
            >
              <span className={styles.indicator}>
                <Icon size={16} aria-hidden="true" />
              </span>
              {orderStatuses[id].label}
            </li>
          )
        })}
      </ol>
      {next && (
        <div className={styles.next}>
          <h2>Что дальше?</h2>
          <p>{next}</p>
        </div>
      )}
    </section>
  )
}
