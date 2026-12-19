import { describe, it, expect } from 'vitest'
import zh from '../i18n/zh'
import en from '../i18n/en'
import {
  toolDefinitions,
  localizeTool,
  getCategories,
  filterTools,
} from './tools'

const zhTools = toolDefinitions.map((def) => localizeTool(def, zh))
const enTools = toolDefinitions.map((def) => localizeTool(def, en))

describe('工具元数据配置', () => {
  it('工具 id 唯一', () => {
    const ids = toolDefinitions.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('每个工具的 i18n key 在中英词条中都存在且非空', () => {
    for (const def of toolDefinitions) {
      expect(zh.tools[def.titleKey]).toBeTruthy()
      expect(zh.tools[def.descKey]).toBeTruthy()
      expect(en.tools[def.titleKey]).toBeTruthy()
      expect(en.tools[def.descKey]).toBeTruthy()
    }
  })

  it('localizeTool 正确映射标题 / 描述 / 分类', () => {
    const compressor = toolDefinitions.find((t) => t.id === 'image-compressor')!
    const localized = localizeTool(compressor, zh)
    expect(localized.title).toBe(zh.tools.imageCompressor)
    expect(localized.description).toBe(zh.tools.imageCompressorDesc)
    expect(localized.categoryLabel).toBe(zh.tools.designTool)
  })
})

describe('分类派生', () => {
  it('返回去重的分类，顺序稳定', () => {
    expect(getCategories()).toEqual(['design', 'efficiency'])
  })
})

describe('搜索过滤', () => {
  it('空关键词返回全部', () => {
    expect(filterTools(zhTools, '')).toEqual(zhTools)
    expect(filterTools(zhTools, '   ')).toEqual(zhTools)
  })

  it('中文标题命中', () => {
    const result = filterTools(zhTools, '压缩')
    expect(result.map((t) => t.id)).toContain('image-compressor')
  })

  it('英文标题命中', () => {
    const result = filterTools(enTools, 'compressor')
    expect(result.map((t) => t.id)).toContain('image-compressor')
  })

  it('英文描述命中', () => {
    const result = filterTools(enTools, 'bookmark')
    expect(result.map((t) => t.id)).toContain('bookmark-converter')
  })

  it('分类标签命中', () => {
    const result = filterTools(enTools, 'efficiency')
    expect(result.map((t) => t.id)).toContain('bookmark-converter')
  })

  it('大小写不敏感', () => {
    expect(filterTools(enTools, 'COMPRESSOR').length).toBe(
      filterTools(enTools, 'compressor').length
    )
  })

  it('无匹配返回空数组', () => {
    expect(filterTools(zhTools, '不存在的工具xyz')).toEqual([])
  })
})

describe('i18n 词条对齐', () => {
  const collectKeys = (obj: Record<string, unknown>, prefix = ''): string[] => {
    return Object.entries(obj).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return collectKeys(value as Record<string, unknown>, path)
      }
      return [path]
    })
  }

  it('中英词条拥有完全一致的 key 集合', () => {
    const zhKeys = collectKeys(zh as unknown as Record<string, unknown>).sort()
    const enKeys = collectKeys(en as unknown as Record<string, unknown>).sort()
    expect(enKeys).toEqual(zhKeys)
  })

  it('seo 词条中英均非空', () => {
    expect(zh.seo.lang).toBe('zh-CN')
    expect(en.seo.lang).toBe('en')
    expect(zh.seo.home.title).toBeTruthy()
    expect(zh.seo.home.description).toBeTruthy()
    expect(en.seo.home.title).toBeTruthy()
    expect(en.seo.home.description).toBeTruthy()
    expect(zh.seo.siteName).toBeTruthy()
    expect(en.seo.siteName).toBeTruthy()
  })

  it('每个工具都有独立的 seo 与介绍词条', () => {
    for (const def of toolDefinitions) {
      const id = def.id as keyof typeof zh.seo.tools
      expect(zh.seo.tools[id].title).toBeTruthy()
      expect(zh.seo.tools[id].description).toBeTruthy()
      expect(en.seo.tools[id].title).toBeTruthy()
      expect(en.seo.tools[id].description).toBeTruthy()
      expect(zh.toolIntro[id].body).toBeTruthy()
      expect(zh.toolIntro[id].faq.length).toBeGreaterThan(0)
      expect(en.toolIntro[id].body).toBeTruthy()
      expect(en.toolIntro[id].faq.length).toBeGreaterThan(0)
    }
  })
})
