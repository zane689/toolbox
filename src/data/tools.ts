import type { IconName } from '../store/useToolStore'
import type zh from '../i18n/zh'

type TranslationSet = typeof zh

/** 工具分类的稳定标识（与展示语言无关） */
export type CategoryKey = 'design' | 'efficiency'

/** i18n tools 节点下的字段名 */
export type ToolTitleKey = 'imageCompressor' | 'imageCropper' | 'bookmarkConverter'
export type ToolDescKey = 'imageCompressorDesc' | 'imageCropperDesc' | 'bookmarkConverterDesc'
export type ToolNameKey = ToolTitleKey | ToolDescKey

export interface ToolDefinition {
  id: string
  iconName: IconName
  category: CategoryKey
  titleKey: ToolTitleKey
  descKey: ToolDescKey
}

/**
 * 工具卡片的可编辑覆盖项（管理后台 /admin 使用）。
 * 内置工具（直接开发的）：只覆盖 名称/简介/图片/标签，i18n 默认文案为兜底。
 * 外链工具（外部添加的）：用完整记录 ExternalTool 描述，见下。
 * - image 为 dataURL（上传时自动压缩）。
 */
export interface ToolOverride {
  name?: string
  description?: string
  image?: string
  tags?: string[]
}

/** 管理后台添加的外部工具：点击卡片直接跳转 externalUrl */
export interface ExternalTool {
  id: string
  name: string
  description: string
  category: CategoryKey
  image?: string
  tags: string[]
  externalUrl: string
}

/**
 * 工具元数据的唯一来源。
 * 这里只存稳定标识（id / 图标 / 分类 key / i18n key），不存任何展示文案。
 * 展示文案一律由 i18n 提供，从根本上消除"中文硬编码 + 三处重复映射"。
 */
export const toolDefinitions: ToolDefinition[] = [
  {
    id: 'image-compressor',
    iconName: 'image',
    category: 'design',
    titleKey: 'imageCompressor',
    descKey: 'imageCompressorDesc',
  },
  {
    id: 'image-cropper',
    iconName: 'crop',
    category: 'design',
    titleKey: 'imageCropper',
    descKey: 'imageCropperDesc',
  },
  {
    id: 'bookmark-converter',
    iconName: 'bookmark',
    category: 'efficiency',
    titleKey: 'bookmarkConverter',
    descKey: 'bookmarkConverterDesc',
  },
]

/**
 * 出厂级默认覆盖项：部署后想让某工具的文案/图片/标签长期生效，
 * 把管理后台导出的 JSON 合并到这里即可（无需依赖访客 localStorage）。
 * 优先级：i18n 默认 < defaultOverrides < 用户管理后台 overrides。
 */
export const defaultOverrides: Record<string, ToolOverride> = {}

/** 分类 key → i18n 文案字段 */
export const categoryLabelKey: Record<CategoryKey, keyof TranslationSet['tools']> = {
  design: 'designTool',
  efficiency: 'efficiencyTool',
}

/** 按顺序返回分类（去重），供分类页渲染 */
export function getCategories(): CategoryKey[] {
  return Array.from(new Set(toolDefinitions.map((tool) => tool.category)))
}

/**
 * 根据 i18n 文案解析出某个内置工具在当前语言下的展示信息。
 * overrides 为管理后台的用户覆盖项（可选），优先级见 defaultOverrides 注释。
 */
export function localizeTool(
  def: ToolDefinition,
  t: TranslationSet,
  overrides: Record<string, ToolOverride> = {}
): LocalizedTool {
  const ov: ToolOverride = { ...defaultOverrides[def.id], ...overrides[def.id] }
  return {
    kind: 'builtin' as const,
    id: def.id,
    iconName: def.iconName,
    category: def.category,
    title: ov.name?.trim() ? ov.name : t.tools[def.titleKey],
    description: ov.description?.trim() ? ov.description : t.tools[def.descKey],
    categoryLabel: t.tools[categoryLabelKey[def.category]],
    image: ov.image?.trim() ? ov.image : undefined,
    tags: ov.tags ?? [],
  }
}

/** 外链工具转换为统一的本地化展示结构，分类文案按 i18n 计算 */
export function localizeExternalTool(
  ext: ExternalTool,
  t: TranslationSet
): LocalizedTool {
  return {
    kind: 'external',
    id: ext.id,
    iconName: 'link',
    category: ext.category,
    title: ext.name,
    description: ext.description,
    categoryLabel: t.tools[categoryLabelKey[ext.category]],
    image: ext.image?.trim() ? ext.image : undefined,
    externalUrl: ext.externalUrl,
    tags: ext.tags ?? [],
  }
}

/** 统一的工具展示结构：内置工具（进详情页）与外链工具（跳外部网站）共享 */
export interface LocalizedTool {
  kind: 'builtin' | 'external'
  id: string
  iconName: IconName
  category: CategoryKey
  title: string
  description: string
  categoryLabel: string
  image?: string
  externalUrl?: string
  tags: string[]
}

/**
 * 按关键词过滤已本地化的工具（纯函数，便于单测）。
 * 命中范围：标题、描述、分类标签、标签 chips；大小写不敏感，前后空格忽略。
 */
export function filterTools(tools: LocalizedTool[], query: string): LocalizedTool[] {
  const q = query.trim().toLowerCase()
  if (!q) return tools
  return tools.filter(
    (tool) =>
      tool.title.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.categoryLabel.toLowerCase().includes(q) ||
      tool.tags.some((tag) => tag.toLowerCase().includes(q))
  )
}
