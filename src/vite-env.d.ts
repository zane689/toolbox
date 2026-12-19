/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 管理后台访问密码（在 .env 中配置，必须设置才能登录管理后台） */
  readonly VITE_ADMIN_PASSWORD?: string
  /** 站点地址，用于构建 sitemap.xml / robots.txt；未配置时默认 https://toolbox.zane689188.workers.dev */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
