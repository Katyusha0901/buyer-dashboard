import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import order from '../../../../public/data/order.json'
import { useOrder } from './useOrder'

describe('useOrder', () => {
  test('отменяет незавершённый запрос при размонтировании', () => {
    const request = vi.fn<typeof fetch>().mockReturnValue(new Promise<Response>(() => {}))
    vi.stubGlobal('fetch', request)

    const { unmount } = renderHook(useOrder)
    const signal = request.mock.calls[0]?.[1]?.signal
    expect(signal?.aborted).toBe(false)

    unmount()
    expect(signal?.aborted).toBe(true)
  })

  test.each(['ответ', 'ошибку'])(
    'игнорирует %s отменённого запроса после очистки эффекта',
    async (outcome) => {
      let finishFirst!: (response: Response) => void
      const first = new Promise<Response>((resolve) => {
        finishFirst = resolve
      })
      const request = vi
        .fn<typeof fetch>()
        .mockReturnValueOnce(first)
        .mockResolvedValueOnce(Response.json(order))
      vi.stubGlobal('fetch', request)

      const { result } = renderHook(useOrder, { reactStrictMode: true })
      expect(request.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
      await waitFor(() => expect(result.current.state.status).toBe('success'))

      // Даже если транспорт не прервал первую попытку, её результат уже устарел.
      await act(async () => {
        finishFirst(
          outcome === 'ответ'
            ? Response.json({ ...order, number: 'old' })
            : new Response(null, { status: 500 }),
        )
        await first
      })

      expect(result.current.state).toEqual({ status: 'success', data: order })
    },
  )
})
