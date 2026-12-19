import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/context'

const SCRIPT_ID = 'app-jsonld'

type JsonLdObject = Record<string, unknown>

/**
 * 根据路由注入 JSON-LD 结构化数据：
 * - 工具页：SoftwareApplication + FAQPage
 * - 其他页：WebSite
 */
export function useJsonLd() {
  const { pathname } = useLocation()
  const { t } = useI18n()

  useEffect(() => {
    // 收藏页与后台为私有/管理页面（noindex），不输出结构化数据
    if (pathname.startsWith('/favorites') || pathname.startsWith('/admin')) {
      document.getElementById(SCRIPT_ID)?.remove()
      return
    }

    let data: JsonLdObject | JsonLdObject[]

    if (pathname.startsWith('/tool/')) {
      const id = pathname.slice('/tool/'.length).split('/')[0]
      const intro = t.toolIntro[id as keyof typeof t.toolIntro]
      const toolSeo = t.seo.tools[id as keyof typeof t.seo.tools]

      const software: JsonLdObject = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: t.tools[id as keyof typeof t.tools] ?? t.seo.siteName,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Web browser',
        description: toolSeo?.description ?? t.seo.home.description,
        url: window.location.href,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      }

      if (intro) {
        const faq: JsonLdObject = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: intro.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }
        data = [software, faq]
      } else {
        data = software
      }
    } else {
      data = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: t.seo.siteName,
        description: t.seo.home.description,
        url: window.location.origin,
        inLanguage: t.seo.lang,
      }
    }

    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = SCRIPT_ID
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(data)
  }, [pathname, t])
}
