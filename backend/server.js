import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

const PORT = 3001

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

let variantsDb = []
let resultsDb = []

app.get('/api/tasks', (req, res) => {
  res.json(MOCK_TASKS)
})

app.post('/api/variants', (req, res) => {
  const variant = req.body
  variantsDb.push(variant)
  res.json(variant)
})

app.get('/api/variants', (req, res) => {
  res.json(variantsDb)
})

app.get('/api/variants/:id', (req, res) => {
  const variant = variantsDb.find(v => v.id === req.params.id)
  if (variant) {
    res.json(variant)
  } else {
    res.status(404).json({ error: 'Вариант не найден' })
  }
})

app.delete('/api/variants/:id', (req, res) => {
  variantsDb = variantsDb.filter(v => v.id !== req.params.id)
  res.json({ success: true })
})

app.post('/api/check', (req, res) => {
  const { variantId, studentName, tasks, answers } = req.body
  let correctTasks = 0

  const details = tasks.map(task => {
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
      correctAnswer: task.correctAnswer,
      correct: isCorrect,
      explanation: finalExplanation
    }
  })

  const result = { totalTasks: tasks.length, correctTasks, details }

  const variant = variantsDb.find(v => v.id === variantId)
  const variantTitle = variant ? variant.title : 'Сданный вариант'

  resultsDb.push({ id: Date.now().toString(), studentName, variantTitle, result })
  res.json(result)
})

app.get('/api/results', (req, res) => {
  res.json(resultsDb)
})

app.put('/api/results/:recordId/task/:taskId', (req, res) => {
  const { recordId, taskId } = req.params
  const { correct } = req.body
  const record = resultsDb.find(r => r.id === recordId)
  if (record) {
    const detail = record.result.details.find(d => d.taskId === taskId)
    if (detail) {
      detail.correct = correct
      record.result.correctTasks = record.result.details.filter(d => d.correct).length
    }
  }
  res.json({ success: true })
})

app.delete('/api/results', (req, res) => {
  resultsDb = []
  res.json({ success: true, message: 'Все результаты удалены' })
})

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`))