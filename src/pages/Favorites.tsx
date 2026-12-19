import ToolCard from '../components/tools/ToolCard'
import { useI18n } from '../i18n/context'
import { useLocalizedTools } from '../hooks/useLocalizedTools'

function Favorites() {
  const { t } = useI18n()
  const { favoriteTools } = useLocalizedTools()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">{t.favorites.title}</h1>

      {favoriteTools.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-600 text-xl">{t.favorites.empty}</p>
          <p className="text-gray-400 mt-2">{t.favorites.emptySub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favoriteTools.map((tool) => (
            <ToolCard
              key={tool.id}
              id={tool.id}
              kind={tool.kind}
              title={tool.title}
              description={tool.description}
              category={tool.categoryLabel}
              iconName={tool.iconName}
              image={tool.image}
              tags={tool.tags}
              externalUrl={tool.externalUrl}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Favorites
