import { describe, it, beforeEach, expect, jest } from '@jest/globals'
import request from 'supertest'
import app from '../app.js'
import fs from 'node:fs'

const TEACHER_AUTH = { Authorization: 'Bearer teacher-secret' }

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

const createTestVariant = (id = 'v-test', title = 'Тестовый вариант', tasks = TEST_TASKS) =>
  request(app)
    .post('/api/variants')
    .set(TEACHER_AUTH)
    .send({ id, title, topic: 'JS', tasks })

const check = (answers, extra = {}) =>
  request(app)
    .post('/api/check')
    .send({
      variantId: 'v-test',
      studentName: 'Студент Тестов',
      answers,
      ...extra
    })

beforeEach(async () => {
  await request(app).delete('/api/results').set(TEACHER_AUTH)
  await createTestVariant()
})

describe('Авторизация управляющих API', () => {
  it('GET /api/variants без токена возвращает 401', async () => {
    const res = await request(app).get('/api/variants')
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Требуется авторизация преподавателя')
  })

  it('GET /api/results без токена возвращает 401', async () => {
    const res = await request(app).get('/api/results')
    expect(res.status).toBe(401)
  })

  it('POST /api/variants без токена возвращает 401', async () => {
    const res = await request(app).post('/api/variants').send({
      id: 'v-anon',
      title: 'Без токена',
      topic: 'JS',
      tasks: []
    })
    expect(res.status).toBe(401)
  })

  it('POST /api/variants с токеном проходит', async () => {
    const res = await request(app)
      .post('/api/variants')
      .set(TEACHER_AUTH)
      .send({ id: 'v-auth', title: 'С токеном', topic: 'JS', tasks: [] })
    expect(res.status).toBe(200)
  })
})

describe('Персистентность', () => {
  it('данные сохраняются в db.json и читаются при повторной загрузке', async () => {
    const dbPath = process.env.DB_PATH || 'db.json'
    expect(fs.existsSync(dbPath)).toBe(true)

    await createTestVariant('v-persist', 'Персистентный', [])

    const raw = JSON.parse(fs.readFileSync(dbPath, 'utf8'))
    expect(raw.variants.some((v) => v.id === 'v-persist')).toBe(true)

    const res = await request(app).get('/api/variants/v-persist')
    expect(res.status).toBe(200)
  })
})

describe('POST /api/check — серверная проверка ответов', () => {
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
    await createTestVariant('v-1', 'Контрольная №1')

    const res = await check(
      { js1: '1', js3: 'Замыкание — это функция, которая запоминает своё окружение' },
      { variantId: 'v-1' }
    )

    expect(res.status).toBe(200)

    const results = await request(app).get('/api/results').set(TEACHER_AUTH)
    const record = results.body.find((r) => r.studentName === 'Студент Тестов')

    expect(record).toBeTruthy()
    expect(record.variantTitle).toBe('Контрольная №1')
    expect(record.result.correctTasks).toBe(2)
  })

  it('не падает, если answers не передан', async () => {
    const res = await request(app)
      .post('/api/check')
      .send({ variantId: 'v-test', studentName: 'Тест' })
    expect(res.status).toBe(200)
  })

  it('создаёт несколько записей при повторной сдаче', async () => {
    await check({ js1: '1', js3: 'Замыкание — это функция с окружением' })
    await check({ js1: '0', js3: 'Замыкание — это функция с окружением' })
    const results = await request(app).get('/api/results').set(TEACHER_AUTH)
    expect(results.body.length).toBe(2)
  })

  it('не падает при ручной правке несуществующего taskId', async () => {
    await check({ js1: '1', js3: 'Замыкание — это функция с окружением' })
    const results = await request(app).get('/api/results').set(TEACHER_AUTH)
    const id = results.body[0].id
    const res = await request(app)
      .put(`/api/results/${id}/task/несуществующий`)
      .set(TEACHER_AUTH)
      .send({ correct: true })
    expect(res.status).toBe(200)
  })

  it('возвращает 404 для неизвестного variantId', async () => {
    const res = await check(
      { js1: '1', js3: 'Замыкание — это функция с окружением внутри' },
      { variantId: 'не-существует' }
    )
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Вариант не найден')
  })

  it('возвращает 200 и нули, если вариант пустой', async () => {
    await createTestVariant('v-empty', 'Пустой', [])
    const res = await check({}, { variantId: 'v-empty' })
    expect(res.status).toBe(200)
    expect(res.body.totalTasks).toBe(0)
    expect(res.body.correctTasks).toBe(0)
  })

  it('не отдаёт correctAnswer студенту в ответе', async () => {
    const res = await check({ js1: '1', js3: 'Замыкание — это функция с окружением' })
    expect(res.body.details[0].correctAnswer).toBeUndefined()
    expect(res.body.details[1].correctAnswer).toBeUndefined()
  })
})

describe('Ручная корректировка результатов', () => {
  let recordId

  beforeEach(async () => {
    await request(app).delete('/api/results').set(TEACHER_AUTH)
    await createTestVariant()
    await check({ js1: '0', js3: 'Замыкание — это функция, которая запоминает окружение' })

    const results = await request(app).get('/api/results').set(TEACHER_AUTH)
    recordId = results.body[results.body.length - 1].id
  })

  it('пересчитывает correctTasks при исправлении оценки преподавателем', async () => {
    expect((await request(app).get('/api/results').set(TEACHER_AUTH)).body[0].result.correctTasks).toBe(1)

    await request(app)
      .put(`/api/results/${recordId}/task/js1`)
      .set(TEACHER_AUTH)
      .send({ correct: true })

    const after = (await request(app).get('/api/results').set(TEACHER_AUTH)).body[0]
    expect(after.result.correctTasks).toBe(2)
    expect(after.result.details.find((d) => d.taskId === 'js1').correct).toBe(true)
  })

  it('позволяет и снять, и вернуть отметку', async () => {
    await request(app)
      .put(`/api/results/${recordId}/task/js3`)
      .set(TEACHER_AUTH)
      .send({ correct: false })
    expect((await request(app).get('/api/results').set(TEACHER_AUTH)).body[0].result.correctTasks).toBe(0)

    await request(app)
      .put(`/api/results/${recordId}/task/js3`)
      .set(TEACHER_AUTH)
      .send({ correct: true })
    expect((await request(app).get('/api/results').set(TEACHER_AUTH)).body[0].result.correctTasks).toBe(1)
  })

  it('очищает все результаты без падения', async () => {
    const res = await request(app).delete('/api/results').set(TEACHER_AUTH)

    expect(res.status).toBe(200)
    expect((await request(app).get('/api/results').set(TEACHER_AUTH)).body).toEqual([])
  })
})

describe('loadDb — обработка повреждённого и отсутствующего db.json', () => {
  const dbPath = process.env.DB_PATH || 'db.json'

  beforeEach(() => {
    fs.rmSync(dbPath, { force: true })
    fs.rmSync(`${dbPath}.broken`, { force: true })
  })

  it('создаёт пустую БД, если файла нет', async () => {
    expect(fs.existsSync(dbPath)).toBe(false)

    jest.resetModules()
    const { default: freshApp } = await import('../app.js')

    const res = await request(freshApp).get('/api/variants').set(TEACHER_AUTH)
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('не падает и делает резервную копию при битом db.json', async () => {
    fs.writeFileSync(dbPath, '{ битый json')
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

    jest.resetModules()
    const { default: freshApp } = await import('../app.js')

    const res = await request(freshApp).get('/api/variants').set(TEACHER_AUTH)
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
    expect(fs.existsSync(`${dbPath}.broken`)).toBe(true)

    consoleError.mockRestore()
  })
})

describe('Варианты и задачи', () => {
  it('возвращает список задач без correctAnswer', async () => {
    const res = await request(app).get('/api/tasks')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThan(0)
    expect(res.body[0].correctAnswer).toBeUndefined()
  })

  it('возвращает 404 для несуществующего варианта', async () => {
    const res = await request(app).get('/api/variants/не-существует')
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Вариант не найден')
  })

  it('возвращает вариант без correctAnswer в tasks', async () => {
    const res = await request(app).get('/api/variants/v-test')
    expect(res.status).toBe(200)
    expect(res.body.tasks[0].correctAnswer).toBeUndefined()
  })

  it('удаляет вариант по id', async () => {
    await createTestVariant('v-del', 'На удаление')

    const del = await request(app).delete('/api/variants/v-del').set(TEACHER_AUTH)
    expect(del.status).toBe(200)
    expect(del.body.success).toBe(true)

    const after = await request(app).get('/api/variants/v-del')
    expect(after.status).toBe(404)
  })
})