import { useState, useRef, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Save, Trash2, Upload, X, Plus, Check, LogOut, Settings, KeyRound,
  Tag, Tags, LayoutGrid, Shield, Pencil, ChevronDown, ExternalLink as ExternalLinkIcon,
} from 'lucide-react'
import { useI18n } from '../i18n/context'
import {
  useAdminStore, hasCustomOverride,
} from '../store/useAdminStore'
import { useAdminAuth } from '../store/useAdminAuth'
import {
  toolDefinitions, type ToolOverride, type ExternalTool, type CategoryKey,
} from '../data/tools'

/** 把上传图片压缩为 512px 的 JPEG dataURL，控制 localStorage 体积 */
function compressToDataUrl(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read failed'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('decode failed'))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('canvas unavailable'))
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}

const inputCls =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition'
const labelCls = 'block text-sm font-medium text-gray-900 mb-1.5'

/** 标签选择器：从标签池勾选；池中不存在的已选标签以「孤立项」显示可移除 */
function TagPicker({
  selected, onChange,
}: {
  selected: string[]
  onChange: (next: string[]) => void
}) {
  const { t } = useI18n()
  const tagPool = useAdminStore((s) => s.tagPool)

  const orphans = selected.filter((tag) => !tagPool.includes(tag))
  const options = [...tagPool, ...orphans]

  const toggle = (tag: string) => {
    if (selected.includes(tag)) onChange(selected.filter((s) => s !== tag))
    else onChange([...selected, tag])
  }

  return (
    <div>
      <span className={labelCls}>{t.admin.chooseTags}</span>
      {options.length === 0 ? (
        <p className="text-xs text-gray-400">{t.admin.tagsHint}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((tag) => {
            const active = selected.includes(tag)
            const isOrphan = !tagPool.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggle(tag)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border transition-colors ${
                  active
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {active && <Check className="h-3 w-3" />}
                {tag}
                {isOrphan && <span className={active ? 'text-white/50' : 'text-gray-400'}>·</span>}
              </button>
            )
          })}
        </div>
      )}
      <p className="text-xs text-gray-400 mt-2">{t.admin.tagsHint}</p>
    </div>
  )
}

/** 图片上传区（带预览 / 移除） */
function ImagePicker({
  value, onChange,
}: {
  value: string
  onChange: (next: string) => void
}) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t.admin.imageType)
      return
    }
    setBusy(true)
    setError('')
    try {
      onChange(await compressToDataUrl(file))
    } catch {
      setError(t.admin.imageType)
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <span className={labelCls}>{t.admin.image}</span>
      <div className="flex items-start gap-4">
        {value ? (
          <div className="relative">
            <img
              src={value}
              alt=""
              className="w-24 h-24 object-cover rounded-lg border border-gray-200"
            />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute -top-2 -right-2 p-1 bg-white border border-gray-200 rounded-full shadow hover:bg-gray-100"
              aria-label={t.admin.removeImage}
            >
              <X className="h-3.5 w-3.5 text-gray-500" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors"
          >
            <Upload className="h-6 w-6" />
          </button>
        )}
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {busy ? '...' : t.admin.uploadImage}
          </button>
          <p className="text-xs text-gray-400 mt-2">{t.admin.imageHint}</p>
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleFile(f)
          }}
        />
      </div>
    </div>
  )
}

/** 内置工具编辑表单：名称 / 简介 / 图片 / 标签（回填已有内容，可编辑后重新提交） */
function BuiltinEditor({ def, initial }: {
  def: (typeof toolDefinitions)[number]
  initial?: ToolOverride
}) {
  const { t } = useI18n()
  const saveOverride = useAdminStore((s) => s.saveOverride)
  const resetOverride = useAdminStore((s) => s.resetOverride)

  const defaultName = t.tools[def.titleKey]
  const defaultDesc = t.tools[def.descKey]

  // 已有内容：有自定义覆盖用覆盖值，没有覆盖则回退到 i18n 默认文案
  const savedName = initial?.name?.trim() ? initial.name : defaultName
  const savedDesc = initial?.description?.trim() ? initial.description : defaultDesc
  const savedImage = initial?.image ?? ''
  const savedTags = initial?.tags ?? []
  const customized = Boolean(
    initial?.name || initial?.description || initial?.image || (initial?.tags && initial.tags.length)
  )

  const [name, setName] = useState(savedName)
  const [description, setDescription] = useState(savedDesc)
  const [image, setImage] = useState(savedImage)
  const [tags, setTags] = useState<string[]>(savedTags)
  const dirty =
    name !== savedName ||
    description !== savedDesc ||
    image !== savedImage ||
    JSON.stringify(tags) !== JSON.stringify(savedTags)

  // 提交：值等于默认文案时存空串，让工具回退到 i18n 默认（切换语言时仍能跟随）
  const save = () => {
    const cleanName = name.trim()
    const cleanDesc = description.trim()
    const cleanImage = image.trim()
    setName(cleanName || defaultName)
    setDescription(cleanDesc || defaultDesc)
    setImage(cleanImage)
    saveOverride(def.id, {
      name: cleanName && cleanName !== defaultName ? cleanName : '',
      description: cleanDesc && cleanDesc !== defaultDesc ? cleanDesc : '',
      image: cleanImage,
      tags,
    })
  }

  // 恢复默认：清空本地表单与覆盖项
  const handleReset = () => {
    setName(defaultName)
    setDescription(defaultDesc)
    setImage('')
    setTags([])
    resetOverride(def.id)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={labelCls}>{t.admin.name}</label>
          <input
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={defaultName}
          />
          {name.trim() !== defaultName && (
            <p className="text-xs text-gray-400 mt-1">{t.admin.statusDefault}：{defaultName}</p>
          )}
        </div>
        <div>
          <label className={labelCls}>{t.admin.category}</label>
          <div className="px-3 py-2 border border-gray-100 bg-gray-50 rounded-lg text-sm text-gray-500">
            {t.tools[def.category === 'design' ? 'designTool' : 'efficiencyTool']}
          </div>
        </div>
      </div>
      <div>
        <label className={labelCls}>{t.admin.description}</label>
        <textarea
          className={`${inputCls} min-h-[72px] resize-y`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={defaultDesc}
        />
        {description.trim() !== defaultDesc && (
          <p className="text-xs text-gray-400 mt-1">{t.admin.statusDefault}：{defaultDesc}</p>
        )}
      </div>
      <ImagePicker value={image} onChange={setImage} />
      <TagPicker selected={tags} onChange={setTags} />
      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={save}
          disabled={!dirty}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save className="h-4 w-4" />
          {t.admin.save}
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={!customized && !dirty}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t.admin.reset}
        </button>
        {dirty ? (
          <span className="text-amber-600 text-sm">{t.admin.unsaved}</span>
        ) : customized ? (
          <span
            className="inline-flex items-center gap-1.5 text-green-600 text-sm"
            title={t.admin.savedHint}
          >
            <Check className="h-4 w-4" />
            {t.admin.saved}
          </span>
        ) : (
          <span className="text-gray-400 text-sm">{t.admin.usingDefault}</span>
        )}
      </div>
    </div>
  )
}

/** 外部工具编辑 / 新增表单：名称 / 简介 / 图片 / 标签 / 网站网址 */
function ExternalEditor({ tool, isNew, onDone }: {
  tool: ExternalTool
  isNew: boolean
  onDone: (id?: string) => void
}) {
  const { t } = useI18n()
  const addExternalTool = useAdminStore((s) => s.addExternalTool)
  const updateExternalTool = useAdminStore((s) => s.updateExternalTool)
  const removeExternalTool = useAdminStore((s) => s.removeExternalTool)

  const [name, setName] = useState(tool.name)
  const [description, setDescription] = useState(tool.description)
  const [image, setImage] = useState(tool.image ?? '')
  const [tags, setTags] = useState<string[]>(tool.tags ?? [])
  const [url, setUrl] = useState(tool.externalUrl)
  const [category, setCategory] = useState<CategoryKey>(tool.category ?? 'design')
  const [error, setError] = useState('')

  const save = () => {
    if (!name.trim()) {
      setError(t.admin.nameRequired)
      return
    }
    if (!url.trim()) {
      setError(t.admin.urlRequired)
      return
    }
    let normalized = url.trim()
    if (!/^https?:\/\//i.test(normalized)) normalized = `https://${normalized}`
    const patch = {
      name: name.trim(),
      description: description.trim(),
      image: image.trim() || undefined,
      tags,
      externalUrl: normalized,
      category,
    }
    if (isNew) {
      const newId = `ext-${Date.now().toString(36)}`
      addExternalTool({ id: newId, ...patch })
      onDone(newId)
    } else {
      updateExternalTool(tool.id, patch)
      onDone()
    }
  }

  const deleteTool = () => {
    if (window.confirm(t.admin.deleteConfirm)) {
      removeExternalTool(tool.id)
      onDone()
    }
  }

  const catOptions: Array<{ key: CategoryKey; label: string }> = [
    { key: 'design', label: t.tools.designTool },
    { key: 'efficiency', label: t.tools.efficiencyTool },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={labelCls}>{t.admin.name}</label>
          <input
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.admin.namePlaceholder}
          />
        </div>
        <div>
          <label className={labelCls}>{t.admin.externalUrl}</label>
          <input
            className={inputCls}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t.admin.externalUrlPlaceholder}
          />
          <p className="text-xs text-gray-400 mt-1">{t.admin.externalUrlHint}</p>
        </div>
      </div>
      <div>
        <label className={labelCls}>{t.admin.description}</label>
        <textarea
          className={`${inputCls} min-h-[72px] resize-y`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t.admin.descriptionPlaceholder}
        />
      </div>
      <div>
        <label className={labelCls}>{t.admin.category}</label>
        <div className="flex gap-3">
          {catOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setCategory(opt.key)}
              className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                category === opt.key
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <ImagePicker value={image} onChange={setImage} />
      <TagPicker selected={tags} onChange={setTags} />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          <Save className="h-4 w-4" />
          {t.admin.save}
        </button>
        {!isNew && (
          <button
            type="button"
            onClick={deleteTool}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            {t.admin.delete}
          </button>
        )}
      </div>
    </div>
  )
}

/** 工具管理 Tab */
function ToolsTab() {
  const { t } = useI18n()
  const overrides = useAdminStore((s) => s.overrides)
  const externalTools = useAdminStore((s) => s.externalTools)

  // 编辑态：内置工具 / 已存在外链 / 新增外链草稿（本地草稿，保存前不入 store）
  type View =
    | { mode: 'builtin'; id: string }
    | { mode: 'external'; id: string }
    | { mode: 'new' }
  const [view, setView] = useState<View>({ mode: 'builtin', id: toolDefinitions[0].id })

  const blankExternal: ExternalTool = {
    id: '',
    name: '',
    description: '',
    category: 'design',
    tags: [],
    externalUrl: '',
  }

  const selectBuiltin = (id: string) => setView({ mode: 'builtin', id })
  const selectExternal = (id: string) => setView({ mode: 'external', id })
  const startNewExternal = () => setView({ mode: 'new' })

  const currentBuiltinDef = view.mode === 'builtin'
    ? toolDefinitions.find((d) => d.id === view.id)
    : undefined
  const currentExternal = view.mode === 'external'
    ? externalTools.find((tool) => tool.id === view.id)
    : undefined

  // 新增外链保存后切到该工具；编辑已有外链则停留
  const handleExternalDone = (newId?: string) => {
    if (newId) setView({ mode: 'external', id: newId })
  }

  // 左侧分组折叠状态（默认展开）
  const [builtinOpen, setBuiltinOpen] = useState(true)
  const [externalOpen, setExternalOpen] = useState(true)
  const toggleBtnCls =
    'p-1 -mr-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-200/70 transition-colors'
  const toggleIconCls = (open: boolean) =>
    `h-4 w-4 transition-transform duration-200 ${open ? '' : '-rotate-90'}`

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
      {/* 左侧：工具列表 */}
      <aside className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              {t.admin.builtinSection}
            </h2>
            <button
              type="button"
              onClick={() => setBuiltinOpen((v) => !v)}
              aria-expanded={builtinOpen}
              aria-label={builtinOpen ? t.admin.collapse : t.admin.expand}
              title={builtinOpen ? t.admin.collapse : t.admin.expand}
              className={toggleBtnCls}
            >
              <ChevronDown className={toggleIconCls(builtinOpen)} />
            </button>
          </div>
          <div className={`space-y-2 ${builtinOpen ? '' : 'hidden'}`}>
            {toolDefinitions.map((def) => {
              const active = view.mode === 'builtin' && view.id === def.id
              const customized = hasCustomOverride(overrides, def.id)
              const ov = overrides[def.id]
              const displayName = ov?.name?.trim() ? ov.name : t.tools[def.titleKey]
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => selectBuiltin(def.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                    active
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{displayName}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        customized
                          ? active ? 'bg-white/20 text-white' : 'bg-green-50 text-green-700'
                          : active ? 'bg-white/20 text-white/70' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {customized ? t.admin.statusCustom : t.admin.statusDefault}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${active ? 'text-white/60' : 'text-gray-400'}`}>
                    {def.id}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              {t.admin.externalSection}
            </h2>
            <button
              type="button"
              onClick={() => setExternalOpen((v) => !v)}
              aria-expanded={externalOpen}
              aria-label={externalOpen ? t.admin.collapse : t.admin.expand}
              title={externalOpen ? t.admin.collapse : t.admin.expand}
              className={toggleBtnCls}
            >
              <ChevronDown className={toggleIconCls(externalOpen)} />
            </button>
          </div>
          <div className={`space-y-2 ${externalOpen ? '' : 'hidden'}`}>
            {externalTools.length === 0 && (
              <p className="text-xs text-gray-400 px-1">{t.admin.externalHint}</p>
            )}
            {externalTools.map((tool) => {
              const active = view.mode === 'external' && view.id === tool.id
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => selectExternal(tool.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                    active
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">
                      {tool.name.trim() || t.admin.adding}
                    </span>
                    <ExternalLinkIcon className={`h-3.5 w-3.5 flex-shrink-0 ${active ? 'text-white/60' : 'text-gray-400'}`} />
                  </div>
                  <div className={`text-xs mt-1 truncate ${active ? 'text-white/60' : 'text-gray-400'}`}>
                    {tool.externalUrl}
                  </div>
                </button>
              )
            })}
            <button
              type="button"
              onClick={startNewExternal}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-gray-300 text-gray-600 text-sm hover:border-gray-900 hover:text-gray-900 transition-colors"
            >
              <Plus className="h-4 w-4" />
              {t.admin.addExternal}
            </button>
          </div>
        </div>
      </aside>

      {/* 右侧：编辑区 */}
      <section className="bg-white border border-gray-200 rounded-lg p-6">
        {currentBuiltinDef ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                {overrides[currentBuiltinDef.id]?.name?.trim() || t.tools[currentBuiltinDef.titleKey]}
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-xs text-gray-400">{currentBuiltinDef.id}</span>
                <Link
                  to={`/tool/${currentBuiltinDef.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 transition-colors"
                >
                  {t.admin.viewPage}
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <p className="text-xs text-gray-400 -mt-4 mb-6">{t.admin.builtinHint}</p>
            <BuiltinEditor key={currentBuiltinDef.id} def={currentBuiltinDef} initial={overrides[currentBuiltinDef.id]} />
          </>
        ) : currentExternal ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                {t.admin.editing}：{currentExternal.name || currentExternal.id}
              </h2>
            </div>
            <p className="text-xs text-gray-400 -mt-4 mb-6">{t.admin.externalHint}</p>
            <ExternalEditor
              key={currentExternal.id}
              tool={currentExternal}
              isNew={false}
              onDone={handleExternalDone}
            />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">{t.admin.adding}</h2>
            </div>
            <p className="text-xs text-gray-400 -mt-4 mb-6">{t.admin.externalHint}</p>
            <ExternalEditor
              key="new"
              tool={blankExternal}
              isNew
              onDone={handleExternalDone}
            />
          </>
        )}
      </section>
    </div>
  )
}

/** 标签管理 Tab（独立模块）：增 / 改名（联动全部工具）/ 删除（联动全部工具） */
function TagsTab() {
  const { t } = useI18n()
  const tagPool = useAdminStore((s) => s.tagPool)
  const overrides = useAdminStore((s) => s.overrides)
  const externalTools = useAdminStore((s) => s.externalTools)
  const addTag = useAdminStore((s) => s.addTag)
  const renameTag = useAdminStore((s) => s.renameTag)
  const removeTag = useAdminStore((s) => s.removeTag)

  const [newTag, setNewTag] = useState('')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')

  const usageOf = (tag: string) =>
    Object.values(overrides).filter((ov) => ov.tags?.includes(tag)).length +
    externalTools.filter((tool) => tool.tags.includes(tag)).length

  const handleAdd = () => {
    const name = newTag.trim()
    if (!name) {
      setError(t.admin.tagEmpty)
      return
    }
    if (tagPool.includes(name)) {
      setError(t.admin.tagExists)
      return
    }
    addTag(name)
    setNewTag('')
    setError('')
  }

  const startRename = (tag: string) => {
    setEditing(tag)
    setEditingValue(tag)
  }

  const commitRename = () => {
    if (editing && editingValue.trim() && editingValue.trim() !== editing) {
      renameTag(editing, editingValue.trim())
    }
    setEditing(null)
  }

  const handleRemove = (tag: string) => {
    if (window.confirm(t.admin.removeTagConfirm)) {
      removeTag(tag)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-1">{t.admin.tagPoolTitle}</h2>
        <p className="text-sm text-gray-500">{t.admin.tagPoolDesc}</p>
      </div>

      {/* 新增 */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <label className={labelCls}>{t.admin.addTag}</label>
        <div className="flex gap-3">
          <input
            className={inputCls}
            value={newTag}
            placeholder={t.admin.tagPlaceholder}
            onChange={(e) => { setNewTag(e.target.value); setError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors flex-shrink-0"
          >
            <Plus className="h-4 w-4" />
            {t.admin.addTag}
          </button>
        </div>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>

      {/* 标签列表 */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        {tagPool.length === 0 ? (
          <p className="text-sm text-gray-400 flex items-center gap-2">
            <Tag className="h-4 w-4" />
            {t.admin.noTags}
          </p>
        ) : (
          <ul className="space-y-3">
            {tagPool.map((tag) => (
              <li key={tag} className="flex items-center gap-3">
                {editing === tag ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      className={inputCls}
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename()
                        if (e.key === 'Escape') setEditing(null)
                      }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={commitRename}
                      className="text-gray-600 hover:text-gray-900 p-1.5"
                      aria-label={t.admin.rename}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="text-gray-400 hover:text-gray-600 p-1.5"
                      aria-label={t.admin.cancel}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="px-2.5 py-1 bg-gray-50 text-gray-700 border border-gray-200 rounded text-sm">
                      {tag}
                    </span>
                    <span className="text-xs text-gray-400 flex-1">
                      {t.admin.usageCount.replace('{count}', String(usageOf(tag)))}
                    </span>
                    <button
                      type="button"
                      onClick={() => startRename(tag)}
                      className="p-1.5 text-gray-400 hover:text-gray-900 transition-colors"
                      aria-label={t.admin.rename}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(tag)}
                      className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                      aria-label={t.admin.remove}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** 设置 Tab：修改管理后台密码 */
function SettingsTab() {
  const { t } = useI18n()
  const changePassword = useAdminAuth((s) => s.changePassword)
  const resetPassword = useAdminAuth((s) => s.resetPassword)
  const hasCustomPassword = useAdminAuth((s) => s.hasCustomPassword)

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const clearFeedback = () => {
    if (error) setError('')
    if (notice) setNotice('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    setError('')
    setNotice('')
    if (!current.trim()) {
      setError(t.admin.currentWrong)
      return
    }
    if (next.length < 6) {
      setError(t.admin.newTooShort)
      return
    }
    if (next !== confirm) {
      setError(t.admin.confirmMismatch)
      return
    }
    if (next === current) {
      setError(t.admin.samePassword)
      return
    }
    setSaving(true)
    const ok = await changePassword(current, next)
    setSaving(false)
    if (!ok) {
      setError(t.admin.currentWrong)
      return
    }
    setCurrent('')
    setNext('')
    setConfirm('')
    setNotice(t.admin.passwordChanged)
  }

  const handleReset = () => {
    if (window.confirm(t.admin.resetPasswordConfirm)) {
      resetPassword()
      setCurrent('')
      setNext('')
      setConfirm('')
      setError('')
      setNotice(t.admin.passwordResetDone)
    }
  }

  return (
    <div className="max-w-xl">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="h-4 w-4 text-gray-500" />
          <h2 className="text-lg font-semibold text-gray-900">{t.admin.settingsTitle}</h2>
        </div>
        <p className="text-xs text-gray-500 mb-6 leading-relaxed">{t.admin.settingsHint}</p>

        <p className="inline-flex items-center gap-1.5 text-xs text-gray-500 mb-5 px-2.5 py-1 rounded-full bg-gray-100">
          <Shield className="h-3.5 w-3.5" />
          {hasCustomPassword ? t.admin.passwordSavedLocal : t.admin.passwordSavedEnv}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="pwd-current" className={labelCls}>{t.admin.currentPassword}</label>
            <input
              id="pwd-current"
              type="password"
              autoComplete="current-password"
              className={inputCls}
              value={current}
              onChange={(e) => { setCurrent(e.target.value); clearFeedback() }}
              placeholder={t.admin.currentPasswordPlaceholder}
            />
          </div>
          <div>
            <label htmlFor="pwd-new" className={labelCls}>{t.admin.newPassword}</label>
            <input
              id="pwd-new"
              type="password"
              autoComplete="new-password"
              className={inputCls}
              value={next}
              onChange={(e) => { setNext(e.target.value); clearFeedback() }}
              placeholder={t.admin.newPasswordPlaceholder}
            />
          </div>
          <div>
            <label htmlFor="pwd-confirm" className={labelCls}>{t.admin.confirmPassword}</label>
            <input
              id="pwd-confirm"
              type="password"
              autoComplete="new-password"
              className={inputCls}
              value={confirm}
              onChange={(e) => { setConfirm(e.target.value); clearFeedback() }}
              placeholder={t.admin.confirmPasswordPlaceholder}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-500">{error}</p>
          )}
          {notice && (
            <p role="status" className="inline-flex items-center gap-1.5 text-sm text-green-600">
              <Check className="h-4 w-4" />
              {notice}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              {t.admin.savePassword}
            </button>
            {hasCustomPassword && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                {t.admin.resetPassword}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

function Admin() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const logout = useAdminAuth((s) => s.logout)
  const [tab, setTab] = useState<'tools' | 'tags' | 'settings'>('tools')

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  const tabBtn = (key: 'tools' | 'tags' | 'settings', label: string, Icon: typeof Tag) => {
    const active = tab === key
    return (
      <button
        type="button"
        onClick={() => setTab(key)}
        aria-current={active ? 'page' : undefined}
        className={`relative inline-flex items-center gap-2 h-14 px-4 text-sm font-medium whitespace-nowrap transition-colors ${
          active ? 'text-white' : 'text-gray-400 hover:text-gray-200'
        }`}
      >
        <Icon className="h-4 w-4" />
        {label}
        {active && <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-t bg-white" />}
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 管理后台专用导航栏：不继承前台站点导航 */}
      <header className="sticky top-0 z-30 bg-gray-900 text-white shadow-sm">
        <div className="container mx-auto px-4 h-14 flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Shield className="h-4 w-4" />
            </span>
            <h1 className="text-base font-semibold tracking-wide">{t.admin.title}</h1>
          </div>

          <nav
            className="flex items-center gap-1 h-full flex-1 min-w-0 overflow-x-auto"
            aria-label={t.admin.title}
          >
            {tabBtn('tools', t.admin.tabTools, LayoutGrid)}
            {tabBtn('tags', t.admin.tabTags, Tags)}
            {tabBtn('settings', t.admin.tabSettings, Settings)}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            aria-label={t.admin.logout}
            title={t.admin.logout}
            className="p-2 -mr-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <p className="text-xs text-gray-500 mb-5">{t.admin.hint}</p>
        {tab === 'tools' ? <ToolsTab /> : tab === 'tags' ? <TagsTab /> : <SettingsTab />}
      </main>
    </div>
  )
}

export default Admin
