import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** 站点默认地址：未配置自定义域名时使用 Cloudflare 线上默认地址 */
const DEFAULT_SITE_URL = 'https://nibwren.zane689188.workers.dev'

/** 需要进入 sitemap 的公开路由（/admin、/favorites 等私有页面不收录） */
const SITEMAP_ROUTES: { path: string; changefreq: string; priority: string }[] = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/categories', changefreq: 'monthly', priority: '0.8' },
  { path: '/tool/image-compressor', changefreq: 'monthly', priority: '0.9' },
  { path: '/tool/image-cropper', changefreq: 'monthly', priority: '0.9' },
  { path: '/tool/bookmark-converter', changefreq: 'monthly', priority: '0.8' },
]

function buildSitemap(siteUrl: string): string {
  const urls = SITEMAP_ROUTES.map(
    (r) => `  <url>
    <loc>${siteUrl}${r.path}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

function buildRobots(siteUrl: string): string {
  // 不在这里写 Disallow: /admin —— robots 是公开文件，写出来等于告诉别人后台路径；
  // 后台页面本身已输出 noindex，搜索引擎不会收录。
  return `User-agent: *
Allow: /
Disallow: /favorites

Sitemap: ${siteUrl}/sitemap.xml
`
}

/**
 * 构建时按 VITE_SITE_URL 生成 sitemap.xml / robots.txt，
 * 部署到 pages.dev 或未来换自定义域名只需改环境变量，无需改代码。
 */
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(siteUrl) })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(siteUrl) })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL?.trim() || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    plugins: [react(), seoFiles(siteUrl)],
  }
})
