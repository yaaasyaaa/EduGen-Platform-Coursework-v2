import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const getDbPath = () =>
  process.env.DB_PATH ? path.resolve(process.env.DB_PATH) : path.join(__dirname, 'db.json')

export function loadDb(dbPath = getDbPath()) {
  if (!fs.existsSync(dbPath)) {
    return { variants: [], results: [] }
  }
  try {
    const raw = fs.readFileSync(dbPath, 'utf8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Некорректный формат db.json')
    }
    return {
      variants: Array.isArray(parsed.variants) ? parsed.variants : [],
      results: Array.isArray(parsed.results) ? parsed.results : []
    }
  } catch (error) {
    console.error(`Ошибка чтения ${dbPath}:`, error.message)
    const backupPath = `${dbPath}.broken`
    try {
      fs.copyFileSync(dbPath, backupPath)
      console.error(`Повреждённый файл сохранён как ${backupPath}`)
    } catch {
      // ignore
    }
    return { variants: [], results: [] }
  }
}