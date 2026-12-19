import { useId, type ReactNode } from 'react'

interface PageBannerProps {
  title: string
  subtitle?: string
  /** 可选的操作按钮区（与首页 Banner 按钮保持同样风格） */
  children?: ReactNode
  /** 外层 section 的额外类名，默认 mb-16 */
  className?: string
}

/**
 * 全站统一的深色圆角 Banner（首页 Hero、分类页等）：
 * 渐变底 + 光晕 + 网格 + 小鸟水印，文字区限制宽度保证可读性。
 */
function PageBanner({ title, subtitle, children, className = 'mb-16' }: PageBannerProps) {
  const gridId = useId()

  return (
    <section className={`animate-fade-in ${className}`}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-800 text-white px-6 py-14 sm:px-12 sm:py-16 shadow-sm">
        {/* 背景装饰：光晕 + 网格 + 大号小鸟水印 */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/[0.06] blur-3xl" />
          <svg className="absolute inset-0 h-full w-full opacity-[0.06]">
            <defs>
              <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0v32" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${gridId})`} />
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
            {title}
          </h1>
          {subtitle && (
            <p className={`text-base sm:text-lg text-neutral-300 ${children ? 'mb-8' : ''}`}>
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>
    </section>
  )
}

export default PageBanner
