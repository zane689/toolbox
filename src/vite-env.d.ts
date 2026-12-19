/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 管理后台访问密码（在 .env 中配置，必须设置才能登录管理后台） */
  readonly VITE_ADMIN_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
