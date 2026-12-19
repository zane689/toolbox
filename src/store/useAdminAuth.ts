import { create } from 'zustand'

const AUTH_KEY = 'site-admin-auth'
const PWD_KEY = 'site-admin-pwd'

/**
 * 管理后台访问密码（优先级从低到高）：
 * 1. .env 的 VITE_ADMIN_PASSWORD（构建时注入；源码中不写死任何密码）
 * 2. 管理后台「设置」里修改的密码（保存在当前浏览器 localStorage，哈希存储）
 * 未配置 VITE_ADMIN_PASSWORD 时无法用环境变量密码登录，需在 .env 中设置后重新构建。
 * 说明：纯前端站点没有服务端校验，密码仅用于阻止普通访客误入管理后台，
 * 不应视为对敏感数据的真正安全防护。
 */
export const ENV_ADMIN_PASSWORD =
  (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined)?.trim() || ''

/** 是否已通过环境变量配置了管理密码 */
export const HAS_ENV_ADMIN_PASSWORD = ENV_ADMIN_PASSWORD.length > 0

/** 密码哈希：安全上下文用 SHA-256，不可用（如非 https 的局域网地址）时回退明文标记 */
async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
      return `sha256:${hex}`
    }
  } catch {
    /* 回退为明文标记 */
  }
  return `plain:${password}`
}

function readStoredHash(): string | null {
  try {
    return localStorage.getItem(PWD_KEY)
  } catch {
    return null
  }
}

function readAuthed(): boolean {
  try {
    return sessionStorage.getItem(AUTH_KEY) === '1'
  } catch {
    return false
  }
}

/** 校验密码是否匹配当前生效的密码（自定义哈希优先，否则对比环境变量密码） */
async function verifyPassword(password: string): Promise<boolean> {
  const stored = readStoredHash()
  if (stored) return (await hashPassword(password)) === stored
  if (!HAS_ENV_ADMIN_PASSWORD) return false
  return password === ENV_ADMIN_PASSWORD
}

interface AdminAuthStore {
  /** 是否已登录（会话级：刷新仍保持，关闭标签页后失效） */
  authed: boolean
  /** 当前浏览器是否已修改过密码（存在自定义密码哈希） */
  hasCustomPassword: boolean
  login: (password: string) => Promise<boolean>
  logout: () => void
  /** 修改密码：校验当前密码 → 保存新密码哈希；当前密码错误返回 false */
  changePassword: (current: string, next: string) => Promise<boolean>
  /** 清除自定义密码，恢复为 .env 中配置的密码 */
  resetPassword: () => void
}

export const useAdminAuth = create<AdminAuthStore>((set) => ({
  authed: readAuthed(),
  hasCustomPassword: readStoredHash() !== null,

  login: async (password) => {
    const ok = await verifyPassword(password)
    if (!ok) return false
    try {
      sessionStorage.setItem(AUTH_KEY, '1')
    } catch {
      /* 隐私模式下可能写入失败，仅内存态生效 */
    }
    set({ authed: true })
    return true
  },

  logout: () => {
    try {
      sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* ignore */
    }
    set({ authed: false })
  },

  changePassword: async (current, next) => {
    const ok = await verifyPassword(current)
    if (!ok) return false
    try {
      localStorage.setItem(PWD_KEY, await hashPassword(next))
      set({ hasCustomPassword: true })
    } catch {
      return false
    }
    return true
  },

  resetPassword: () => {
    try {
      localStorage.removeItem(PWD_KEY)
      set({ hasCustomPassword: false })
    } catch {
      /* ignore */
    }
  },
}))
