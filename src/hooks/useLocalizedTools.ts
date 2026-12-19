import { useMemo } from 'react'
import { useI18n } from '../i18n/context'
import { useToolStore } from '../store/useToolStore'
import { useAdminStore } from '../store/useAdminStore'
import {
  toolDefinitions,
  localizeTool,
  localizeExternalTool,
  filterTools,
  type LocalizedTool,
} from '../data/tools'

/**
 * 统一的工具数据源 hook：
 * - 内置工具（直接开发的）按当前语言本地化，并合并管理后台的覆盖项
 * - 合并管理后台添加的外部工具（点击卡片跳转外部网站）
 * - 基于当前语言的文案做搜索：修复了旧版"界面显示英文、却用中文源数据过滤"导致英文搜不到的问题
 * - 派生收藏列表
 *
 * 所有工具列表页面共用此 hook，消除重复的 toolLabel / categoryKey 映射。
 */
export function useLocalizedTools() {
  const { t } = useI18n()
  const searchQuery = useToolStore((state) => state.searchQuery)
  const favorites = useToolStore((state) => state.favorites)
  const { overrides, externalTools } = useAdminStore()

  // t 是 zh/en 常量对象，引用稳定，可作为依赖
  const allTools = useMemo(
    () => [
      ...toolDefinitions.map((def) => localizeTool(def, t, overrides)),
      ...externalTools.map((ext) => localizeExternalTool(ext, t)),
    ],
    [t, overrides, externalTools]
  )

  const filteredTools = useMemo(
    () => filterTools(allTools, searchQuery),
    [allTools, searchQuery]
  )

  const favoriteTools = useMemo(
    () => allTools.filter((tool) => favorites.includes(tool.id)),
    [allTools, favorites]
  )

  return { allTools, filteredTools, favoriteTools, favorites }
}

export type { LocalizedTool }
