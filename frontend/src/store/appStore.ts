import { create } from 'zustand'
import type { GenerateResponse, InputType, Language } from '../types'
import type { AIProvider } from '../lib/aiModels'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'info'
  title: string
  message: string
  read: boolean
  createdAt: string
}

export interface LocalHistoryEntry {
  id: string
  type: InputType
  language: Language
  content_preview: string
  test_count: number
  created_at: string
  result: GenerateResponse
}

export interface AppSettings {
  useMock: boolean
  defaultLanguage: Language
  maxTestCases: number
  editorFontSize: number
  selectedModel: string
  openaiModel: string
  aiProvider: AIProvider
}

interface SessionBucket {
  notifications: Notification[]
  history: LocalHistoryEntry[]
  lastInputs: Record<string, string>
}

interface AppStore {
  currentUserId: string | null

  notifications: Notification[]
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void
  markAllRead: () => void
  clearNotifications: () => void

  history: LocalHistoryEntry[]
  addHistory: (entry: Omit<LocalHistoryEntry, 'id' | 'created_at'>) => void
  deleteHistory: (id: string) => void
  clearHistory: () => void

  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void

  searchQuery: string
  setSearchQuery: (q: string) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void

  lastInputs: Record<string, string>
  setLastInput: (page: string, value: string) => void

  initializeSession: (userId: string | null) => void
  clearSessionData: () => void
}

const SETTINGS_STORAGE_KEY = 'testgen-settings'
const SESSION_STORAGE_PREFIX = 'testgen-session:'

const DEFAULT_SETTINGS: AppSettings = {
  useMock: false,
  defaultLanguage: 'python',
  maxTestCases: 10,
  editorFontSize: 13,
  selectedModel: 'gpt-4o',
  openaiModel: 'gpt-4o',
  aiProvider: 'openai',
}

const EMPTY_SESSION: SessionBucket = {
  notifications: [],
  history: [],
  lastInputs: {},
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    const settings = { ...DEFAULT_SETTINGS, ...parsed }
    if (!settings.selectedModel) settings.selectedModel = settings.openaiModel || DEFAULT_SETTINGS.selectedModel
    if (!settings.openaiModel) settings.openaiModel = settings.selectedModel || DEFAULT_SETTINGS.openaiModel
    return settings
  } catch {
    return DEFAULT_SETTINGS
  }
}

function saveSettings(settings: AppSettings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // ignore storage errors
  }
}

function getSessionStorageKey(userId: string) {
  return `${SESSION_STORAGE_PREFIX}${userId}`
}

function loadSessionBucket(userId: string): SessionBucket {
  try {
    const raw = localStorage.getItem(getSessionStorageKey(userId))
    if (!raw) return EMPTY_SESSION
    const parsed = JSON.parse(raw) as Partial<SessionBucket>
    return {
      notifications: parsed.notifications ?? [],
      history: parsed.history ?? [],
      lastInputs: parsed.lastInputs ?? {},
    }
  } catch {
    return EMPTY_SESSION
  }
}

function saveSessionBucket(userId: string, bucket: SessionBucket) {
  try {
    localStorage.setItem(getSessionStorageKey(userId), JSON.stringify(bucket))
  } catch {
    // ignore storage errors
  }
}

function persistCurrentSession(state: Pick<AppStore, 'currentUserId' | 'notifications' | 'history' | 'lastInputs'>) {
  if (!state.currentUserId) return
  saveSessionBucket(state.currentUserId, {
    notifications: state.notifications,
    history: state.history,
    lastInputs: state.lastInputs,
  })
}

export const useAppStore = create<AppStore>()((set, get) => ({
  currentUserId: null,

  notifications: [],
  addNotification: (n) =>
    set((s) => {
      const notifications = [
        {
          ...n,
          id: crypto.randomUUID(),
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...s.notifications,
      ].slice(0, 20)
      const next = { ...s, notifications }
      persistCurrentSession(next)
      return { notifications }
    }),
  markAllRead: () =>
    set((s) => {
      const notifications = s.notifications.map((n) => ({ ...n, read: true }))
      const next = { ...s, notifications }
      persistCurrentSession(next)
      return { notifications }
    }),
  clearNotifications: () =>
    set((s) => {
      const next = { ...s, notifications: [] }
      persistCurrentSession(next)
      return { notifications: [] }
    }),

  history: [],
  addHistory: (entry) =>
    set((s) => {
      const history = [
        { ...entry, id: crypto.randomUUID(), created_at: new Date().toISOString() },
        ...s.history,
      ].slice(0, 50)
      const next = { ...s, history }
      persistCurrentSession(next)
      return { history }
    }),
  deleteHistory: (id) =>
    set((s) => {
      const history = s.history.filter((h) => h.id !== id)
      const next = { ...s, history }
      persistCurrentSession(next)
      return { history }
    }),
  clearHistory: () =>
    set((s) => {
      const next = { ...s, history: [] }
      persistCurrentSession(next)
      return { history: [] }
    }),

  settings: loadSettings(),
  updateSettings: (patch) =>
    set((s) => {
      const settings = { ...s.settings, ...patch }
      if (patch.selectedModel && !patch.openaiModel) settings.openaiModel = patch.selectedModel
      if (patch.openaiModel && !patch.selectedModel) settings.selectedModel = patch.openaiModel
      saveSettings(settings)
      return { settings }
    }),

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),

  lastInputs: {},
  setLastInput: (page, value) =>
    set((s) => {
      const lastInputs = { ...s.lastInputs, [page]: value }
      const next = { ...s, lastInputs }
      persistCurrentSession(next)
      return { lastInputs }
    }),

  initializeSession: (userId) => {
    const bucket = userId ? loadSessionBucket(userId) : EMPTY_SESSION
    set({
      currentUserId: userId,
      notifications: bucket.notifications,
      history: bucket.history,
      lastInputs: bucket.lastInputs,
      searchQuery: '',
      searchOpen: false,
    })
  },

  clearSessionData: () => {
    const userId = get().currentUserId
    if (userId) {
      saveSessionBucket(userId, EMPTY_SESSION)
    }
    set({
      notifications: [],
      history: [],
      lastInputs: {},
      searchQuery: '',
      searchOpen: false,
    })
  },
}))
