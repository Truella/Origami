import { create } from 'zustand'

interface UIStore {
  history: []
  presets: []
}

export const useUIStore = create<UIStore>()(() => ({
  history: [],
  presets: [],
}))
