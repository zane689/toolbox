import { Link } from 'react-router-dom'
import ToolCard from '../components/tools/ToolCard'
import { useI18n } from '../i18n/context'
import { useLocalizedTools } from '../hooks/useLocalizedTools'

function Home() {
  const { t } = useI18n()
  const { filteredTools: tools } = useLocalizedTools()

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 pt-5 pb-16">
        {/* Hero Banner */}
        <section className="mb-16 animate-fade-in">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-800 text-white px-6 py-14 sm:px-12 sm:py-16 shadow-sm">
            {/* 背景装饰：光晕 + 网格 + 大号小鸟水印 */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
              <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/[0.06] blur-3xl" />
              <svg className="absolute inset-0 h-full w-full opacity-[0.06]">
                <defs>
                  <pattern id="hero-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M32 0H0v32" fill="none" stroke="white" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hero-grid)" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute -right-6 -bottom-10 hidden h-64 w-64 text-white/10 sm:block md:h-80 md:w-80"
              >
                <path d="M16 7h.01" />
                <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
                <path d="m20 7 2 .5-2 .5" />
                <path d="M10 18v3" />
                <path d="M14 17.75V21" />
                <path d="M7 18a6 6 0 0 0 3.84-10.61" />
              </svg>
            </div>

            <div className="relative max-w-2xl">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight tracking-tight">
                {t.home.heading}
              </h1>
              <p className="text-base sm:text-lg text-neutral-300 mb-8">
                {t.home.subtitle}
              </p>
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
            </div>
          </div>
        </section>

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
