export type TaskType = 'test' | 'theory'

export interface Task {
  id: string
  type: TaskType
  topic: string
  question: string
  options?: string[]
  correctAnswer: string | number
  explanation: string
}

export interface Variant {
  id: string
  title: string
  topic: string
  tasks: Task[]
}

export interface VariantAnswer {
  variantId: string
  studentName: string
  answers: Record<string, string>
}

// Обновленный интерфейс — теперь хранит все для детального просмотра
export interface TaskCheckResult {
  taskId: string
  taskQuestion: string
  taskType: TaskType
  options?: string[]
  studentAnswer: string
  correctAnswer: string | number
  correct: boolean
  explanation: string
}

export interface VariantCheckResult {
  totalTasks: number
  correctTasks: number
  details: TaskCheckResult[]
}

export interface AnswerRecord {
  id: string
  variantTitle: string
  studentName: string
  result: VariantCheckResult
}