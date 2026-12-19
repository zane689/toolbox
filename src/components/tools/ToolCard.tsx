import { Link } from 'react-router-dom'
import { Heart, ArrowRight, ExternalLink, Image, Crop, Bookmark, Link as LinkIcon } from 'lucide-react'
import { useToolStore, IconName } from '../../store/useToolStore'
import { useI18n } from '../../i18n/context'

const iconMap: Record<IconName, React.ReactNode> = {
  image: <Image className="h-6 w-6" />,
  crop: <Crop className="h-6 w-6" />,
  bookmark: <Bookmark className="h-6 w-6" />,
  link: <LinkIcon className="h-6 w-6" />,
}

interface ToolCardProps {
  id: string
  kind: 'builtin' | 'external'
  title: string
  description: string
  category: string
  iconName: IconName
  image?: string
  tags?: string[]
  externalUrl?: string
}

function ToolCard({
  id, kind, title, description, category, iconName,
  image, tags, externalUrl
}: ToolCardProps) {
  const { t } = useI18n()
  const favorites = useToolStore(state => state.favorites)
  const addToFavorites = useToolStore(state => state.addToFavorites)
  const removeFromFavorites = useToolStore(state => state.removeFromFavorites)
  const isFavorite = favorites.includes(id)

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isFavorite) {
      removeFromFavorites(id)
    } else {
      addToFavorites(id)
    }
  }

  const tagsList = (tags ?? []).slice(0, 3)

  const cardBody = (
    <div className="h-full bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col">
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {image ? (
              <img src={image} alt={title} className="w-9 h-9 rounded-md object-cover border border-gray-200" />
            ) : (
              <div className="text-gray-600">
                {iconMap[iconName]}
              </div>
            )}
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
              {title}
            </h3>
            {kind === 'external' && (
              <ExternalLink className="h-3.5 w-3.5 text-gray-400 group-hover:text-gray-600" aria-label={t.toolCard.externalLink} />
            )}
          </div>
          <button
            onClick={handleFavorite}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-200 flex-shrink-0"
            aria-label={isFavorite ? t.toolCard.unfavorite : t.toolCard.favorite}
          >
            <Heart
              className={`h-4 w-4 transition-all duration-200 ${isFavorite ? 'text-pink-500 fill-pink-500' : 'text-gray-400 hover:text-pink-500'}`}
            />
          </button>
        </div>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {description}
        </p>
        {tagsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tagsList.map((tag) => (
              <span key={tag} className="px-2 py-0.5 bg-gray-50 text-gray-500 border border-gray-200 rounded text-xs">
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium">
            {category}
          </div>
          <div className="flex items-center text-gray-600 group-hover:text-gray-900 transition-colors duration-200">
            <span className="mr-1.5 text-xs font-medium">
              {kind === 'external' ? t.toolCard.openExternal : t.toolCard.view}
            </span>
            {kind === 'external' ? (
              <ExternalLink className="h-3.5 w-3.5" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5" />
            )}
          </div>
        </div>
      </div>
    </div>
  )

  // 内置工具 → 站内详情页；外链工具 → 直接打开外部网站
  if (kind === 'external' && externalUrl) {
    return (
      <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="block group h-full">
        {cardBody}
      </a>
    )
  }

  return (
    <Link to={`/tool/${id}`} className="block group h-full">
      {cardBody}
    </Link>
  )
}

export default ToolCard
