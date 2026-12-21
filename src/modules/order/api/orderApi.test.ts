import { afterEach, describe, expect, test, vi } from 'vitest'
import order from '../../../../public/data/order.json'
import { getOrder } from './orderApi'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('getOrder', () => {
  test.each([
    ['/', '/data/order.json'],
    ['/buyer-dashboard/', '/buyer-dashboard/data/order.json'],
  ])('загружает заявку с базовым путём %s и передаёт сигнал отмены', async (base, path) => {
    vi.stubEnv('BASE_URL', base)
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json(order))
    vi.stubGlobal('fetch', request)
    const { signal } = new AbortController()

    await expect(getOrder(signal)).resolves.toEqual(order)

    const [url, options] = request.mock.calls[0] ?? []
    expect(url).toBe(path)
    expect(options?.method ?? 'GET').toBe('GET')
    expect(options?.signal).toBe(signal)
  })

  test('допускает пустой список позиций', async () => {
    const empty = { ...order, items: [] }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(empty)))

    await expect(getOrder(new AbortController().signal)).resolves.toEqual(empty)
  })

  test('передаёт сетевую ошибку вызывающему коду', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(getOrder(new AbortController().signal)).rejects.toThrow()
  })

  test.each([404, 500])('отклоняет HTTP %i даже при корректном теле ответа', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(order, { status })))

    await expect(getOrder(new AbortController().signal)).rejects.toThrow()
  })

  test('отклоняет HTML вместо JSON при HTTP 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>')))

    await expect(getOrder(new AbortController().signal)).rejects.toThrow()
  })

  test.each([
    ['null вместо объекта', null],
    ['массив вместо объекта', []],
    ['номер не строка', { ...order, number: 853933 }],
    ['плательщик отсутствует', { ...order, payer: null }],
    ['плательщик задан массивом', { ...order, payer: [] }],
    ['плательщик задан строкой', { ...order, payer: 'ООО' }],
    ['нет списка позиций', { ...order, items: undefined }],
    ['позиции заданы объектом', { ...order, items: {} }],
  ])('отклоняет ответ, если %s', async (_, data) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(data)))

    await expect(getOrder(new AbortController().signal)).rejects.toThrow()
  })
})
