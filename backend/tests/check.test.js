import { describe, it, beforeEach, expect } from '@jest/globals'
import request from 'supertest'
import app from '../app.js'

const TEST_TASKS = [
  {
    id: 'js1',
    type: 'test',
    topic: 'Основы JS',
    question: 'Какой оператор для строгого сравнения?',
    options: ['==', '===', '=', '!='],
    correctAnswer: 1,
    explanation: 'Оператор === сравнивает без приведения типов.'
  },
  {
    id: 'js3',
    type: 'theory',
    topic: 'Основы JS',
    question: 'Что такое замыкание?',
    correctAnswer: 'функция',
    explanation: 'Функция, запоминающая окружение.'
  }
]

const check = (answers, extra = {}) =>
  request(app)
    .post('/api/check')
    .send({
      variantId: 'v-test',
      studentName: 'Студент Тестов',
      tasks: TEST_TASKS,
      answers,
      ...extra
    })

describe('POST /api/check — серверная проверка ответов', () => {
  beforeEach(async () => {
    await request(app).delete('/api/results')
  })

  it('засчитывает верный ответ тестового вопроса и теорию с ключевым словом', async () => {
    const res = await check({
      js1: '1',
      js3: 'Замыкание — это функция, которая запоминает своё окружение'
    })

    expect(res.status).toBe(200)
    expect(res.body.totalTasks).toBe(2)
    expect(res.body.correctTasks).toBe(2)
    expect(res.body.details[0].correct).toBe(true)
    expect(res.body.details[0].explanation).toBe('Оператор === сравнивает без приведения типов.')
    expect(res.body.details[1].correct).toBe(true)
  })

  it('не засчитывает неверный ответ тестового вопроса', async () => {
    const res = await check({
      js1: '0',
      js3: 'Замыкание — это функция, которая запоминает своё окружение'
    })

    expect(res.body.correctTasks).toBe(1)
    expect(res.body.details[0].correct).toBe(false)
  })

  it('отмечает теорию короче 15 символов как неверную с пояснением', async () => {
    const res = await check({ js1: '1', js3: 'функция' })

    expect(res.body.correctTasks).toBe(1)
    expect(res.body.details[1].correct).toBe(false)
    expect(res.body.details[1].explanation).toBe('Ответ слишком короткий (менее 15 символов).')
  })

  it('засчитывает ключевое слово в другом регистре', async () => {
    const res = await check({
      js1: '1',
      js3: 'ЗАМЫКАНИЕ — ЭТО ФУНКЦИЯ С ОКРУЖЕНИЕМ ВНУТРИ СЕБЯ'
    })

    expect(res.body.details[1].correct).toBe(true)
  })

  it('отмечает теорию без ключевого слова как неверную', async () => {
    const res = await check({
      js1: '1',
      js3: 'Замыкание — это какой-то механизм в языке программирования'
    })

    expect(res.body.correctTasks).toBe(1)
    expect(res.body.details[1].correct).toBe(false)
    expect(res.body.details[1].explanation).toBe('Отсутствует ключевое слово.')
  })

  it('обрабатывает отсутствие ответа без падения сервера', async () => {
    const res = await check({ js1: '', js3: '   ' })

    expect(res.status).toBe(200)
    expect(res.body.correctTasks).toBe(0)
    expect(res.body.details[0].explanation).toBe('Ответ не был дан.')
    expect(res.body.details[1].explanation).toBe('Ответ не был дан.')
  })

  it('записывает результат в /api/results с названием варианта', async () => {
    await request(app).post('/api/variants').send({
      id: 'v-1',
      title: 'Контрольная №1',
      topic: 'Смешанный',
      tasks: TEST_TASKS
    })

    const res = await check(
      { js1: '1', js3: 'Замыкание — это функция, которая запоминает своё окружение' },
      { variantId: 'v-1' }
    )

    expect(res.status).toBe(200)

    const results = await request(app).get('/api/results')
    const record = results.body.find(r => r.studentName === 'Студент Тестов')

    expect(record).toBeTruthy()
    expect(record.variantTitle).toBe('Контрольная №1')
    expect(record.result.correctTasks).toBe(2)
  })

  it('возвращает нули при пустом массиве задач', async () => {
    const res = await check({}, { tasks: [] })
    expect(res.body.totalTasks).toBe(0)
    expect(res.body.correctTasks).toBe(0)
  })

  it('не падает, если answers не передан', async () => {
    const res = await request(app)
      .post('/api/check')
      .send({ variantId: 'v-test', studentName: 'Тест', tasks: TEST_TASKS })
    expect(res.status).toBe(200)
  })

  it('создаёт несколько записей при повторной сдаче', async () => {
    await check({ js1: '1', js3: 'Замыкание — это функция с окружением' })
    await check({ js1: '0', js3: 'Замыкание — это функция с окружением' })
    const results = await request(app).get('/api/results')
    expect(results.body.length).toBe(2)
  })

  it('не падает при ручной правке несуществующего taskId', async () => {
    await check({ js1: '1', js3: 'Замыкание — это функция с окружением' })
    const results = await request(app).get('/api/results')
    const id = results.body[0].id
    const res = await request(app)
      .put(`/api/results/${id}/task/несуществующий`)
      .send({ correct: true })
    expect(res.status).toBe(200)
  })

  it('проставляет «Сданный вариант» для неизвестного variantId', async () => {
    await check(
      { js1: '1', js3: 'Замыкание — это функция с окружением внутри' },
      { variantId: 'не-существует' }
    )

    const results = await request(app).get('/api/results')
    const record = results.body[results.body.length - 1]

    expect(record.variantTitle).toBe('Сданный вариант')
  })
})

describe('Ручная корректировка результатов', () => {
  let recordId

  beforeEach(async () => {
    await request(app).delete('/api/results')
    await check({ js1: '0', js3: 'Замыкание — это функция, которая запоминает окружение' })

    const results = await request(app).get('/api/results')
    recordId = results.body[results.body.length - 1].id
  })

  it('пересчитывает correctTasks при исправлении оценки преподавателем', async () => {
    expect((await request(app).get('/api/results')).body[0].result.correctTasks).toBe(1)

    await request(app)
      .put(`/api/results/${recordId}/task/js1`)
      .send({ correct: true })

    const after = (await request(app).get('/api/results')).body[0]
    expect(after.result.correctTasks).toBe(2)
    expect(after.result.details.find(d => d.taskId === 'js1').correct).toBe(true)
  })

  it('позволяет и снять, и вернуть отметку', async () => {
    await request(app).put(`/api/results/${recordId}/task/js3`).send({ correct: false })
    expect((await request(app).get('/api/results')).body[0].result.correctTasks).toBe(0)

    await request(app).put(`/api/results/${recordId}/task/js3`).send({ correct: true })
    expect((await request(app).get('/api/results')).body[0].result.correctTasks).toBe(1)
  })

  it('очищает все результаты без падения', async () => {
    const res = await request(app).delete('/api/results')

    expect(res.status).toBe(200)
    expect((await request(app).get('/api/results')).body).toEqual([])
  })
})

describe('Варианты и задачи', () => {
  beforeEach(async () => {
    await request(app).delete('/api/results')
  })

  it('возвращает список задач', async () => {
    const res = await request(app).get('/api/tasks')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThan(0)
  })

  it('возвращает 404 для несуществующего варианта', async () => {
    const res = await request(app).get('/api/variants/не-существует')
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Вариант не найден')
  })

  it('удаляет вариант по id', async () => {
    await request(app).post('/api/variants').send({
      id: 'v-del',
      title: 'На удаление',
      topic: 'Смешанный',
      tasks: TEST_TASKS
    })

    const del = await request(app).delete('/api/variants/v-del')
    expect(del.status).toBe(200)
    expect(del.body.success).toBe(true)

    const after = await request(app).get('/api/variants/v-del')
    expect(after.status).toBe(404)
  })
})

describe('Ветки проверки ответов', () => {
  beforeEach(async () => {
    await request(app).delete('/api/results')
  })

  it('тестовый вопрос: пустой ответ → «Ответ не был дан.»', async () => {
    const res = await check({ js1: '', js3: 'Замыкание — это функция с окружением' })
    expect(res.body.details[0].explanation).toBe('Ответ не был дан.')
  })

  it('тестовый вопрос: неверный ответ → correct=false без смены explanation', async () => {
    const res = await check({ js1: '3', js3: 'Замыкание — это функция с окружением' })
    expect(res.body.details[0].correct).toBe(false)
    expect(res.body.details[0].explanation).toBe('Оператор === сравнивает без приведения типов.')
  })

  it('теория: короткий ответ → «Ответ слишком короткий»', async () => {
    const res = await check({ js1: '1', js3: 'функция' })
    expect(res.body.details[1].correct).toBe(false)
    expect(res.body.details[1].explanation).toBe('Ответ слишком короткий (менее 15 символов).')
  })

  it('теория: длинный ответ без ключевого слова → «Отсутствует ключевое слово.»', async () => {
    const res = await check({
      js1: '1',
      js3: 'Замыкание — это какой-то механизм в языке программирования'
    })
    expect(res.body.details[1].correct).toBe(false)
    expect(res.body.details[1].explanation).toBe('Отсутствует ключевое слово.')
  })

  it('теория: пустой ответ → «Ответ не был дан.»', async () => {
    const res = await check({ js1: '1', js3: '   ' })
    expect(res.body.details[1].explanation).toBe('Ответ не был дан.')
  })
})