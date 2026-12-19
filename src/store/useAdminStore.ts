import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ToolOverride, ExternalTool } from '../data/tools'

/** 判断某个内置工具是否被自定义过（用于后台状态徽章） */
export function hasCustomOverride(
  overrides: Record<string, ToolOverride>,
  id: string
): boolean {
  const ov = overrides[id]
  if (!ov) return false
  return Boolean(
    ov.name ||
      ov.description ||
      ov.image ||
      (ov.tags && ov.tags.length)
  )
}

interface AdminStore {
  /** 内置工具（直接开发的）的编辑项，以工具 id 为 key */
  overrides: Record<string, ToolOverride>
  /** 管理后台添加的外部工具（点击卡片跳转 externalUrl） */
  externalTools: ExternalTool[]
  /** 标签池：站点统一的标签词表，工具从这里“选择”标签 */
  tagPool: string[]

  // 内置工具
  saveOverride: (id: string, patch: ToolOverride) => void
  resetOverride: (id: string) => void
  resetAllOverrides: () => void

  // 外部工具
  addExternalTool: (tool: ExternalTool) => void
  updateExternalTool: (id: string, patch: Partial<ExternalTool>) => void
  removeExternalTool: (id: string) => void

  // 标签池（改名 / 删除会联动到所有工具的 tags）
  addTag: (name: string) => void
  renameTag: (oldName: string, newName: string) => void
  removeTag: (name: string) => void
}

/**
 * 站点管理后台的统一数据源（管理后台 /admin 写入，持久化到 localStorage）。
 * - overrides：内置工具的名称 / 简介 / 图片 / 标签覆盖项
 * - externalTools：外部工具（含网站网址，卡片点击直接跳转）
 * - tagPool：标签池，标签是“实体”——改名 / 删除会同步到所有引用它的工具
 */
export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      overrides: {},
      externalTools: [],
      tagPool: [],

      saveOverride: (id, patch) =>
        set((state) => {
          const next: ToolOverride = { ...state.overrides[id], ...patch }
          const isEmpty =
            !next.name &&
            !next.description &&
            !next.image &&
            !(next.tags && next.tags.length)
          const overrides = { ...state.overrides }
          if (isEmpty) delete overrides[id]
          else overrides[id] = next
          return { overrides }
        }),

      resetOverride: (id) =>
        set((state) => {
          const overrides = { ...state.overrides }
          delete overrides[id]
          return { overrides }
        }),

      resetAllOverrides: () => set({ overrides: {} }),

      addExternalTool: (tool) =>
        set((state) => ({ externalTools: [...state.externalTools, tool] })),

      updateExternalTool: (id, patch) =>
        set((state) => ({
          externalTools: state.externalTools.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          ),
        })),

      removeExternalTool: (id) =>
        set((state) => ({
          externalTools: state.externalTools.filter((t) => t.id !== id),
        })),

      addTag: (name) =>
        set((state) => {
          const trimmed = name.trim()
          if (!trimmed || state.tagPool.includes(trimmed)) return state
          return { tagPool: [...state.tagPool, trimmed] }
        }),

      renameTag: (oldName, newName) =>
        set((state) => {
          const target = newName.trim()
          if (!target || target === oldName) return state
          const tagPool = state.tagPool.map((t) => (t === oldName ? target : t))
          const overrides = Object.fromEntries(
            Object.entries(state.overrides).map(([id, ov]) => [
              id,
              { ...ov, tags: ov.tags?.map((t) => (t === oldName ? target : t)) },
            ])
          )
          const externalTools = state.externalTools.map((tool) => ({
            ...tool,
            tags: tool.tags.map((t) => (t === oldName ? target : t)),
          }))
          return { tagPool, overrides, externalTools }
        }),

      removeTag: (name) =>
        set((state) => {
          const tagPool = state.tagPool.filter((t) => t !== name)
          const overrides = Object.fromEntries(
            Object.entries(state.overrides).map(([id, ov]) => [
              id,
              { ...ov, tags: ov.tags?.filter((t) => t !== name) },
            ])
          )
          const externalTools = state.externalTools.map((tool) => ({
            ...tool,
            tags: tool.tags.filter((t) => t !== name),
          }))
          return { tagPool, overrides, externalTools }
        }),
    }),
    {
      name: 'site-admin',
      // 显式列出持久化字段，避免把 actions 序列化进 localStorage
      partialize: (state) => ({
        overrides: state.overrides,
        externalTools: state.externalTools,
        tagPool: state.tagPool,
      }),
    }
  )
)
