import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Info, Image as ImageIcon, Crop, Bookmark } from 'lucide-react'
import { IconName } from '../store/useToolStore'
import { useI18n } from '../i18n/context'
import { useAdminStore } from '../store/useAdminStore'
import BookmarkConverter from '../components/tools/BookmarkConverter'
import ImageCompressorTool from '../components/tools/ImageCompressorTool'
import ImageCropperTool from '../components/tools/ImageCropperTool'
import { toolDefinitions, localizeTool, categoryLabelKey } from '../data/tools'

const iconMap: Record<IconName, React.ReactNode> = {
  image: <ImageIcon className="h-6 w-6" />,
  crop: <Crop className="h-6 w-6" />,
  bookmark: <Bookmark className="h-6 w-6" />,
  link: <ImageIcon className="h-6 w-6" />,
}

function ToolDetail() {
  const { id } = useParams<{ id: string }>()
  const { t } = useI18n()
  const overrides = useAdminStore((state) => state.overrides)
  const toolDef = toolDefinitions.find((def) => def.id === id)
  const tool = toolDef ? localizeTool(toolDef, t, overrides) : undefined

  // 每个工具对应的 tips 文案
  const tips: string[] = toolDef
    ? id === 'image-compressor'
      ? t.imageCompressor.tips
      : id === 'image-cropper'
        ? t.imageCropper.tips
        : t.bookmarkConverter.tips
    : []

  if (!tool) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-8">
        <div className="text-center py-20 animate-fade-in">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info className="h-12 w-12 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold mb-4 text-gray-900">{t.toolDetail.notFoundTitle}</h1>
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200">
            <ArrowLeft className="h-5 w-5 mr-2" />
            {t.toolDetail.notFoundLink}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center mb-8 text-sm">
        <Link to="/" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200 mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t.toolDetail.breadcrumbHome}
        </Link>
        <span className="text-gray-300">/</span>
        <Link to="/categories" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200 mx-4">
          {t.toolDetail.breadcrumbCategories}
        </Link>
        <span className="text-gray-300">/</span>
        <span className="mx-4 text-gray-900 font-medium">{tool.title}</span>
      </div>

      {/* Tool Header */}
      <div className="bg-white rounded-lg shadow-sm p-8 mb-8 border border-gray-100 animate-fade-in">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {tool.image ? (
            <img
              src={tool.image}
              alt={tool.title}
              className="w-20 h-20 rounded-lg object-cover flex-shrink-0 border border-gray-200"
            />
          ) : (
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 flex-shrink-0">
              {iconMap[tool.iconName]}
            </div>
          )}
          <div className="flex-grow">
            <h1 className="text-3xl font-bold mb-2 text-gray-900">{tool.title}</h1>
            <div className="inline-block px-4 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium my-2">
              {t.tools[categoryLabelKey[tool.category]]}
            </div>
            <p className="text-gray-600 text-lg mb-3">{tool.description}</p>
            {tool.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tool.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tool Content */}
      {id === 'image-compressor' && <ImageCompressorTool />}
      {id === 'image-cropper' && <ImageCropperTool />}
      {id === 'bookmark-converter' && <BookmarkConverter />}

      {/* SEO 介绍 + FAQ */}
      {toolDef && (
        <section className="bg-white rounded-lg p-8 mt-8 border border-gray-100 animate-fade-in">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {t.toolIntro[toolDef.id as keyof typeof t.toolIntro].heading}
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            {t.toolIntro[toolDef.id as keyof typeof t.toolIntro].body}
          </p>
          <dl className="space-y-4">
            {t.toolIntro[toolDef.id as keyof typeof t.toolIntro].faq.map((item, i) => (
              <div key={i}>
                <dt className="font-medium text-gray-900 mb-1">{item.q}</dt>
                <dd className="text-gray-600 text-sm leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Tool Tips */}
      <div className="bg-gray-50 rounded-lg p-6 mt-8 border border-gray-200 animate-fade-in">
        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Info className="h-5 w-5 mr-2" />
          {t.toolDetail.tipsTitle}
        </h4>
        <ul className="space-y-2 text-gray-700">
          {tips.map((tip, i) => (
            <li key={i} className="flex items-start">
              <span className="w-2 h-2 bg-gray-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default ToolDetail
