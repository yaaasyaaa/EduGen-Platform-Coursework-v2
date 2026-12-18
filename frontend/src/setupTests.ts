import '@testing-library/jest-dom'
import { TextEncoder, TextDecoder } from 'util'

// Полифиллы для react-router-dom
Object.assign(global, { TextDecoder, TextEncoder })

//Чтобы тесты не делали реальных запросов к серверу
global.fetch = jest.fn((url) => {
  if (url.toString().includes('/tasks')) {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]), // Возвращаем пустой массив заданий
    })
  }

  if (url.toString().includes('/results')) {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]), // Возвращаем пустой массив результатов
    })
  }

  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
  })
}) as jest.Mock