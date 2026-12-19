import { Link } from 'react-router-dom'
import ToolCard from '../components/tools/ToolCard'
import PageBanner from '../components/layout/PageBanner'
import { useI18n } from '../i18n/context'
import { useLocalizedTools } from '../hooks/useLocalizedTools'

function Home() {
  const { t } = useI18n()
  const { filteredTools: tools } = useLocalizedTools()

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 pt-5 pb-16">
        {/* Hero Banner */}
        <PageBanner title={t.home.heading} subtitle={t.home.subtitle}>
          <div className="flex flex-wrap gap-3">
            <a
              href="#tools"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-2.5 font-medium text-neutral-900 transition-colors duration-200 hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-neutral-900"
            >
              {t.home.startBtn}
            </a>
            <Link
              to="/categories"
              className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/5 px-6 py-2.5 font-medium text-white transition-colors duration-200 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-neutral-900"
            >
              {t.home.learnMore}
            </Link>
          </div>
        </PageBanner>

        {/* Tools Grid */}
        <section id="tools" className="mb-16 scroll-mt-24 animate-slide-up">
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
