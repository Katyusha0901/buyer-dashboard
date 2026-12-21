import type { ProcessingStage } from '../types'

export const orderStatuses = {
  received: {
    label: 'Заявка получена',
    next: 'Скоро начнём искать товары у поставщиков. Пока от вас ничего не требуется.',
  },
  matching: {
    label: 'Подбор товаров начат',
    next: 'Уточняем цены и сроки отгрузки у поставщиков. Дождитесь предложения, пока от вас ничего не требуется.',
  },
  partial: {
    label: 'Частичное предложение готово',
    next: 'Проверьте предложенные товары и скачайте учебный счёт. Мы продолжаем подбор.',
  },
  complete: {
    label: 'Подбор завершён',
    next: null,
  },
} satisfies Record<ProcessingStage, { label: string; next: string | null }>
