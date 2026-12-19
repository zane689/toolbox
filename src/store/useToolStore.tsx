import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type IconName = 'image' | 'crop' | 'bookmark' | 'link'

interface ToolStore {
  favorites: string[]
  searchQuery: string
  addToFavorites: (id: string) => void
  removeFromFavorites: (id: string) => void
  setSearchQuery: (query: string) => void
}

/**
 * 全局状态只保存"用户数据"：收藏与搜索词。
 * 工具元数据已移至 data/tools.ts，展示文案由 i18n 提供，此处不再存中文硬编码。
 */
export const useToolStore = create<ToolStore>()(
  persist(
    (set) => ({
      favorites: [],
      searchQuery: '',

      addToFavorites: (id) => set((state) => {
        if (state.favorites.includes(id)) return state
        return { favorites: [...state.favorites, id] }
      }),

      removeFromFavorites: (id) => set((state) => ({
        favorites: state.favorites.filter((favId) => favId !== id)
      })),

      setSearchQuery: (query) => set({ searchQuery: query }),
    }),
    {
      name: 'tool-storage',
      // 只持久化收藏，避免旧的 tools 元数据被固化到 localStorage 覆盖新默认值
      partialize: (state) => ({ favorites: state.favorites }),
    }
  )
)
