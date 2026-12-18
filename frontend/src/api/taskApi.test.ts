import { tasksApi } from './tasksApi'

const mockFetch = (body: unknown, ok = true) =>
  jest.fn().mockResolvedValue({
    ok,
    json: () => Promise.resolve(body)
  })

const getFetchMock = () => globalThis.fetch as unknown as jest.Mock

const lastCall = (): [string, RequestInit] => {
  const calls = getFetchMock().mock.calls

  return calls[calls.length - 1] as [string, RequestInit]
}

beforeEach(() => {
  globalThis.fetch = mockFetch([]) as unknown as typeof fetch
})

test('getAllTasks запрашивает /tasks', async () => {
  await tasksApi.getAllTasks()
  expect(lastCall()[0]).toContain('/tasks')
})

test('createVariant отправляет POST /variants и возвращает результат', async () => {
  globalThis.fetch = mockFetch({ id: 'v1', title: 'T' }) as unknown as typeof fetch
  const result = await tasksApi.createVariant('T', [
    { id: 'js1', type: 'test', topic: 'JS', question: 'Q', options: ['a'], correctAnswer: 0, explanation: 'e' }
  ])

  const call = lastCall()

  expect(call[0]).toContain('/variants')
  expect(call[1].method).toBe('POST')
  expect(result.id).toBe('v1')
})

test('getAllVariants запрашивает /variants', async () => {
  await tasksApi.getAllVariants()
  expect(lastCall()[0]).toContain('/variants')
})

test('getVariantById возвращает null при 404', async () => {
  globalThis.fetch = mockFetch({}, false) as unknown as typeof fetch
  const result = await tasksApi.getVariantById('нет')

  expect(result).toBeNull()
})

test('getVariantById возвращает вариант при 200', async () => {
  globalThis.fetch = mockFetch({ id: 'v1' }) as unknown as typeof fetch
  const result = await tasksApi.getVariantById('v1')

  expect(result).toEqual({ id: 'v1' })
})

test('checkVariant отправляет POST /check с ответами', async () => {
  globalThis.fetch = mockFetch({ totalTasks: 0, correctTasks: 0, details: [] }) as unknown as typeof fetch
  await tasksApi.checkVariant(
    { variantId: 'v1', studentName: 'S', answers: { js1: '1' } },
    []
  )

  const call = lastCall()

  expect(call[0]).toContain('/check')
  expect(call[1].method).toBe('POST')
  const body = JSON.parse(String(call[1].body))

  expect(body.variantId).toBe('v1')
  expect(body.studentName).toBe('S')
})

test('getResults запрашивает /results', async () => {
  await tasksApi.getResults()
  expect(lastCall()[0]).toContain('/results')
})

test('updateStudentResult отправляет PUT', async () => {
  await tasksApi.updateStudentResult('r1', 'js1', true)
  const call = lastCall()

  expect(call[0]).toContain('/results/r1/task/js1')
  expect(call[1].method).toBe('PUT')
  expect(JSON.parse(String(call[1].body))).toEqual({ correct: true })
})

test('clearResults отправляет DELETE /results', async () => {
  await tasksApi.clearResults()
  const call = lastCall()

  expect(call[0]).toContain('/results')
  expect(call[1].method).toBe('DELETE')
})

test('deleteVariant отправляет DELETE /variants/:id', async () => {
  await tasksApi.deleteVariant('v1')
  const call = lastCall()

  expect(call[0]).toContain('/variants/v1')
  expect(call[1].method).toBe('DELETE')
})