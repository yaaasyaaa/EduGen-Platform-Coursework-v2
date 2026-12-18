import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
app.use(cors())
app.use(express.json())

const MOCK_TASKS = [
  { id: 'js1', type: 'test', topic: 'Основы JS', question: 'Какой оператор для строгого сравнения?', options: ['==', '===', '=', '!='], correctAnswer: 1, explanation: 'Оператор === сравнивает без приведения типов.' },
  { id: 'js2', type: 'test', topic: 'Основы JS', question: 'Что вернет typeof null?', options: ['null', 'object', 'undefined', 'number'], correctAnswer: 1, explanation: 'Историческая особенность.' },
  { id: 'js3', type: 'theory', topic: 'Основы JS', question: 'Что такое замыкание?', correctAnswer: 'функция', explanation: 'Функция, запоминающая окружение.' },
  { id: 'js4', type: 'test', topic: 'Основы JS', question: 'Как объявить константу?', options: ['var', 'let', 'const', 'define'], correctAnswer: 2, explanation: 'const создает неизменяемую переменную.' },
  { id: 'js5', type: 'theory', topic: 'Основы JS', question: 'В чем разница между let и var?', correctAnswer: 'область', explanation: 'let имеет блочную область видимости.' },
  { id: 'node1', type: 'test', topic: 'Node.js', question: 'Какой модуль для работы с файлами?', options: ['fs', 'http', 'path', 'os'], correctAnswer: 0, explanation: 'Модуль fs.' },
  { id: 'node2', type: 'theory', topic: 'Node.js', question: 'Что такое event loop?', correctAnswer: 'очередь', explanation: 'Обработка асинхронных операций.' },
  { id: 'node3', type: 'test', topic: 'Node.js', question: 'Какой модуль для создания сервера?', options: ['fs', 'http', 'url', 'net'], correctAnswer: 1, explanation: 'Модуль http.' },
  { id: 'node4', type: 'test', topic: 'Node.js', question: 'Что такое npm?', options: ['Менеджер пакетов', 'База данных', 'Фреймворк', 'Компилятор'], correctAnswer: 0, explanation: 'Node Package Manager.' },
  { id: 'db1', type: 'test', topic: 'Базы данных', question: 'Язык запросов в реляционных БД?', options: ['JS', 'Python', 'SQL', 'C++'], correctAnswer: 2, explanation: 'SQL.' },
  { id: 'db2', type: 'test', topic: 'Базы данных', question: 'Что из этого СУБД?', options: ['MySQL', 'HTML', 'CSS', 'React'], correctAnswer: 0, explanation: 'MySQL.' },
  { id: 'db3', type: 'theory', topic: 'Базы данных', question: 'Что такое первичный ключ?', correctAnswer: 'уникальный', explanation: 'Уникально идентифицирует запись.' },
  { id: 'db4', type: 'test', topic: 'Базы данных', question: 'Оператор для выборки данных?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], correctAnswer: 2, explanation: 'SELECT.' }
]

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'db.json')

let dbLoadFailed = false

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    return { variants: [], results: [] }
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Некорректный формат db.json')
    }
    return {
      variants: Array.isArray(parsed.variants) ? parsed.variants : [],
      results: Array.isArray(parsed.results) ? parsed.results : []
    }
  } catch (error) {
    dbLoadFailed = true
    console.error(`Ошибка чтения ${DB_PATH}:`, error.message)
    const backupPath = `${DB_PATH}.broken`
    try {
      fs.copyFileSync(DB_PATH, backupPath)
      console.error(`Повреждённый файл сохранён как ${backupPath}`)
    } catch {
      // ignore
    }
    return { variants: [], results: [] }
  }
}

function saveDb() {
  if (dbLoadFailed) {
    console.error('Сохранение отключено: db.json повреждён. Исправьте файл и перезапустите сервер.')
    return
  }
  fs.writeFileSync(DB_PATH, JSON.stringify({ variants: variantsDb, results: resultsDb }, null, 2))
}

const toPublicTask = (task) => {
  const rest = { ...task }
  delete rest.correctAnswer
  return rest
}

const toPublicVariant = (variant) => ({
  ...variant,
  tasks: (variant.tasks || []).map(toPublicTask)
})

const db = loadDb()
let variantsDb = db.variants || []
let resultsDb = db.results || []

const TEACHER_TOKEN = process.env.TEACHER_TOKEN || 'teacher-secret'

const requireTeacher = (req, res, next) => {
  const auth = req.headers.authorization
  if (auth !== `Bearer ${TEACHER_TOKEN}`) {
    return res.status(401).json({ error: 'Требуется авторизация преподавателя' })
  }
  next()
}

app.get('/api/tasks', (_req, res) => {
  res.json(MOCK_TASKS.map(toPublicTask))
})

app.get('/api/variants/:id', (req, res) => {
  const variant = variantsDb.find((v) => v.id === req.params.id)
  if (!variant) return res.status(404).json({ error: 'Вариант не найден' })
  res.json(toPublicVariant(variant))
})

app.post('/api/variants', requireTeacher, (req, res) => {
  const variant = req.body
  variantsDb.push(variant)
  saveDb()
  res.json(variant)
})

app.get('/api/variants', requireTeacher, (_req, res) => {
  res.json(variantsDb)
})

app.delete('/api/variants/:id', requireTeacher, (req, res) => {
  variantsDb = variantsDb.filter((v) => v.id !== req.params.id)
  saveDb()
  res.json({ success: true })
})

app.post('/api/check', (req, res) => {
  const { variantId, studentName, answers = {} } = req.body

  const variant = variantsDb.find((v) => v.id === variantId)
  if (!variant) {
    return res.status(404).json({ error: 'Вариант не найден' })
  }

  const tasks = variant.tasks || []
  let correctTasks = 0

  const details = tasks.map((task) => {
    const studentAnswer = (answers[task.id] || '').trim()
    let isCorrect = false
    let finalExplanation = task.explanation

    if (!studentAnswer) {
      finalExplanation = 'Ответ не был дан.'
    } else if (task.type === 'test') {
      isCorrect = String(task.correctAnswer) === studentAnswer
    } else {
      if (studentAnswer.length < 15) {
        isCorrect = false
        finalExplanation = 'Ответ слишком короткий (менее 15 символов).'
      } else {
        const keyword = String(task.correctAnswer).toLowerCase()
        isCorrect = studentAnswer.toLowerCase().includes(keyword)
        if (!isCorrect) finalExplanation = 'Отсутствует ключевое слово.'
      }
    }

    if (isCorrect) correctTasks++

    return {
      taskId: task.id,
      taskQuestion: task.question,
      taskType: task.type,
      options: task.options,
      studentAnswer,
      correct: isCorrect,
      explanation: finalExplanation
    }
  })

  const publicResult = { totalTasks: tasks.length, correctTasks, details }

  const fullDetails = details.map((d, i) => ({
    ...d,
    correctAnswer: tasks[i].correctAnswer
  }))
  const storedResult = { totalTasks: tasks.length, correctTasks, details: fullDetails }

  const variantTitle = variant.title || 'Сданный вариант'

  resultsDb.push({ id: Date.now().toString(), studentName, variantTitle, result: storedResult })
  saveDb()
  res.json(publicResult)
})

app.get('/api/results', requireTeacher, (_req, res) => {
  res.json(resultsDb)
})

app.put('/api/results/:recordId/task/:taskId', requireTeacher, (req, res) => {
  const { recordId, taskId } = req.params
  const { correct } = req.body
  const record = resultsDb.find((r) => r.id === recordId)
  if (record) {
    const detail = record.result.details.find((d) => d.taskId === taskId)
    if (detail) {
      detail.correct = correct
      record.result.correctTasks = record.result.details.filter((d) => d.correct).length
    }
  }
  saveDb()
  res.json({ success: true })
})

app.delete('/api/results', requireTeacher, (_req, res) => {
  resultsDb = []
  saveDb()
  res.json({ success: true, message: 'Все результаты удалены' })
})

export default app