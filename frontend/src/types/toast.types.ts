export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  durationMs: number
}

export interface ToastInput {
  variant?: ToastVariant
  title: string
  description?: string
  durationMs?: number
}

export interface ToastState {
  toasts: ToastItem[]
  addToast: (input: ToastInput) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}
