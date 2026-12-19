import ToolCard from '../components/tools/ToolCard'
import { useI18n } from '../i18n/context'
import { useLocalizedTools } from '../hooks/useLocalizedTools'

function Home() {
  const { t } = useI18n()
  const { filteredTools: tools } = useLocalizedTools()

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <section className="text-center mb-20 pt-8 animate-fade-in">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-gray-900">
              {t.home.heading}
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              {t.home.subtitle}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button className="btn-primary">
                {t.home.startBtn}
              </button>
              <button className="btn-secondary">
                {t.home.learnMore}
              </button>
            </div>
          </div>
        </section>

        {/* Tools Grid */}
        <section className="mb-16 animate-slide-up">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-3 text-gray-900">{t.home.toolsSectionTitle}</h2>
            <p className="text-gray-600 max-w-xl mx-auto text-sm">
              {t.home.toolsSectionDesc}
            </p>
          </div>
          {tools.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500">{t.home.noMatch}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tools.map((tool, index) => (
                <div key={tool.id} className="animate-fade-in h-full" style={{ animationDelay: `${index * 0.1}s` }}>
                  <ToolCard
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
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Home
