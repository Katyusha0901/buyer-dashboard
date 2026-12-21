import type { ScenarioId } from '../types'

export const initialScenario: ScenarioId = 'partial'

export const scenarios = [
  { id: 'received', label: 'Заявка получена' },
  { id: 'matching', label: 'Идёт подбор товаров' },
  { id: 'partial', label: 'Частичное предложение готово' },
] as const satisfies readonly { id: ScenarioId; label: string }[]
