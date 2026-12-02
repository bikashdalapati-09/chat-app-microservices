import { create } from 'zustand'
import type { ToastInput, ToastItem, ToastState } from '@/types'

const DEFAULT_DURATION_MS = 3800
const MAX_VISIBLE_TOASTS = 4

const toastTimers = new Map<string, number>()

function scheduleAutoDismiss(id: string, durationMs: number): void {
  if (durationMs <= 0) return
  const existing = toastTimers.get(id)
  if (existing !== undefined) {
    window.clearTimeout(existing)
  }
  const timer = window.setTimeout(() => {
    toastTimers.delete(id)
    useToastStore.getState().removeToast(id)
  }, durationMs)
  toastTimers.set(id, timer)
}

/**
 * Global toast notification store with auto-dismiss scheduling.
 */
export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: ({
    variant = 'info',
    title,
    description,
    durationMs = DEFAULT_DURATION_MS,
  }: ToastInput) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const nextToast: ToastItem = {
      id,
      variant,
      title,
      description,
      durationMs,
    }

    set((state) => {
      const trimmed = state.toasts.slice(-(MAX_VISIBLE_TOASTS - 1))
      return { toasts: [...trimmed, nextToast] }
    })

    scheduleAutoDismiss(id, durationMs)
    return id
  },

  removeToast: (id) => {
    const timer = toastTimers.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      toastTimers.delete(id)
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },

  clearToasts: () => {
    toastTimers.forEach((timer) => window.clearTimeout(timer))
    toastTimers.clear()
    set({ toasts: [] })
  },
}))

/**
 * Imperative toast notification helpers usable inside components or async handlers.
 */
export const toast = {
  success: (title: string, description?: string, durationMs?: number) =>
    useToastStore
      .getState()
      .addToast({ variant: 'success', title, description, durationMs }),
  error: (title: string, description?: string, durationMs?: number) =>
    useToastStore
      .getState()
      .addToast({ variant: 'error', title, description, durationMs }),
  info: (title: string, description?: string, durationMs?: number) =>
    useToastStore
      .getState()
      .addToast({ variant: 'info', title, description, durationMs }),
}
