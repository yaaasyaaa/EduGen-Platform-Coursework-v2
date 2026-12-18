import { describe, it, expect, afterEach, jest } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { loadDb } from '../db.js'

const tmpFile = path.join(os.tmpdir(), `edugen-test-${Date.now()}.json`)
const brokenFile = `${tmpFile}.broken`

afterEach(() => {
  fs.rmSync(tmpFile, { force: true })
  fs.rmSync(brokenFile, { force: true })
})

describe('loadDb', () => {
  it('возвращает пустые массивы, если файла нет', () => {
    const db = loadDb(tmpFile)
    expect(db).toEqual({ variants: [], results: [] })
  })

  it('читает валидный файл', () => {
    fs.writeFileSync(tmpFile, JSON.stringify({ variants: [{ id: 'v1' }], results: [] }))
    const db = loadDb(tmpFile)
    expect(db.variants).toHaveLength(1)
    expect(db.results).toEqual([])
  })

  it('не падает при битом JSON и сохраняет .broken', () => {
    fs.writeFileSync(tmpFile, '{ битый json')
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const db = loadDb(tmpFile)
    expect(db).toEqual({ variants: [], results: [] })
    expect(fs.existsSync(brokenFile)).toBe(true)
    consoleError.mockRestore()
  })

  it('не падает при JSON с неверным форматом', () => {
    fs.writeFileSync(tmpFile, JSON.stringify('строка вместо объекта'))
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const db = loadDb(tmpFile)
    expect(db).toEqual({ variants: [], results: [] })
    consoleError.mockRestore()
  })

  it('подставляет пустые массивы, если поля не массивы', () => {
    fs.writeFileSync(tmpFile, JSON.stringify({ variants: 'oops', results: null }))
    const db = loadDb(tmpFile)
    expect(db).toEqual({ variants: [], results: [] })
  })
})