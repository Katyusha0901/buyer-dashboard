import { useEffect, useState } from 'react'
import { getOrder } from '../api/orderApi'
import type { OrderDto } from '../types'

type OrderState =
  | { status: 'loading' }
  | { status: 'success'; data: OrderDto }
  | { status: 'error'; message: string }

export function useOrder() {
  const [state, setState] = useState<OrderState>({ status: 'loading' })

  useEffect(() => {
    if (state.status !== 'loading') return

    const controller = new AbortController()
    const { signal } = controller

    getOrder(signal).then(
      (data) => {
        if (!signal.aborted) setState({ status: 'success', data })
      },
      () => {
        if (!signal.aborted) {
          setState({ status: 'error', message: 'Не удалось загрузить заявку' })
        }
      },
    )

    return () => controller.abort()
  }, [state.status])

  function retry() {
    if (state.status === 'error') setState({ status: 'loading' })
  }

  return { state, retry }
}
