import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/context'

/**
 * 单页 SEO 同步：根据当前路由 + 语言，把 title / description / og / canonical
 * 写入 document.head。所有页面共用，避免多处写 document 造成竞态。
 */
function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

export function useSeo() {
  const { pathname } = useLocation()
  const { t } = useI18n()

  useEffect(() => {
    const seo = t.seo
    let title: string
    let description: string

    if (pathname.startsWith('/tool/')) {
      const id = pathname.slice('/tool/'.length).split('/')[0]
      const toolSeo = seo.tools[id as keyof typeof seo.tools]
      if (toolSeo) {
        title = toolSeo.title
        description = toolSeo.description
      } else {
        title = seo.home.title
        description = seo.home.description
      }
    } else if (pathname.startsWith('/categories')) {
      title = seo.categories.title
      description = seo.categories.description
    } else if (pathname.startsWith('/favorites')) {
      title = seo.favorites.title
      description = seo.favorites.description
    } else {
      title = seo.home.title
      description = seo.home.description
    }

    // 收藏页与后台是用户私有/管理页面，不希望被搜索引擎索引
    const isPrivate = pathname.startsWith('/favorites') || pathname.startsWith('/admin')

    // canonical 始终指向当前页（避免从可索引页跳来时残留旧 canonical）
    const setCanonical = () => {
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = `${window.location.origin}${pathname}`
    }

    if (isPrivate) {
      const privateTitle = pathname.startsWith('/admin/login')
        ? `${t.admin.loginTitle} - ${t.admin.title}`
        : pathname.startsWith('/admin')
          ? t.admin.title
          : seo.favorites.title
      const privateDesc = pathname.startsWith('/admin') ? t.admin.subtitle : seo.favorites.description
      document.title = privateTitle
      document.documentElement.lang = seo.lang
      setMeta('name', 'description', privateDesc)
      setMeta('name', 'robots', 'noindex, nofollow')
      setCanonical()
      return
    }

    document.title = title
    document.documentElement.lang = seo.lang
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', seo.siteName)
    setMeta('property', 'og:url', window.location.href)
    setMeta('property', 'og:locale', seo.lang === 'en' ? 'en_US' : 'zh_CN')

    setMeta('name', 'robots', 'index, follow')
    setCanonical()
  }, [pathname, t])
}
