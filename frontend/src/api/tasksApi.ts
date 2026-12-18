import type { Task, Variant, VariantAnswer, VariantCheckResult, AnswerRecord } from '../types/models'

const API_URL = 'http://localhost:3001/api'

export const tasksApi = {
  getAllTasks: async (): Promise<Task[]> => {
    const res = await fetch(`${API_URL}/tasks`)

    return res.json()
  },

  createVariant: async (title: string, tasks: Task[]): Promise<Variant> => {
    const variant: Variant = {
      id: Date.now().toString(),
      title,
      topic: 'Смешанный',
      tasks: tasks.map(t => ({ ...t, id: `${t.id}_${Date.now()}` }))
    }

    const res = await fetch(`${API_URL}/variants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(variant)
    })

    return res.json()
  },

  getAllVariants: async (): Promise<Variant[]> => {
    const res = await fetch(`${API_URL}/variants`)

    return res.json()
  },

  getVariantById: async (id: string): Promise<Variant | null> => {
    const res = await fetch(`${API_URL}/variants/${id}`)

    if (!res.ok) return null

    return res.json()
  },

  checkVariant: async (answer: VariantAnswer, tasks: Task[]): Promise<VariantCheckResult> => {
    const res = await fetch(`${API_URL}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variantId: answer.variantId,
        studentName: answer.studentName,
        tasks,
        answers: answer.answers
      })
    })

    return res.json()
  },

  getResults: async (): Promise<AnswerRecord[]> => {
    const res = await fetch(`${API_URL}/results`)

    return res.json()
  },

  updateStudentResult: async (recordId: string, taskId: string, newCorrect: boolean): Promise<void> => {
    await fetch(`${API_URL}/results/${recordId}/task/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correct: newCorrect })
    })
  },

  clearResults: async (): Promise<void> => {
    await fetch(`${API_URL}/results`, { method: 'DELETE' })
  },

  deleteVariant: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/variants/${id}`, { method: 'DELETE' })
  }
}