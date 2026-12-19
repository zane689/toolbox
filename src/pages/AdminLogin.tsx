import { useState, useRef, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, LogIn } from 'lucide-react'
import { useI18n } from '../i18n/context'
import { useAdminAuth, HAS_ENV_ADMIN_PASSWORD } from '../store/useAdminAuth'

/** 管理后台登录页（独立布局，不继承前台导航栏） */
function AdminLogin() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const authed = useAdminAuth((s) => s.authed)
  const hasCustomPassword = useAdminAuth((s) => s.hasCustomPassword)
  const login = useAdminAuth((s) => s.login)

  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // 已登录直接进后台
  if (authed) return <Navigate to="/admin" replace />

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password.trim() || submitting) {
      setError(t.admin.loginError)
      inputRef.current?.focus()
      return
    }
    setSubmitting(true)
    const ok = await login(password)
    setSubmitting(false)
    if (ok) {
      navigate('/admin', { replace: true })
    } else {
      setError(t.admin.loginError)
      setPassword('')
      inputRef.current?.focus()
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* 顶部条：与管理后台导航栏风格保持一致的品牌区 */}
      <header className="h-14 flex items-center px-4 sm:px-6 border-b border-white/10">
        <div className="container mx-auto flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white">
            <Shield className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-wide text-white">{t.admin.title}</span>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-xl bg-gray-900 text-white flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">{t.admin.loginTitle}</h1>
              <p className="text-sm text-gray-500 mt-1">{t.admin.loginSubtitle}</p>
            </div>

            {!HAS_ENV_ADMIN_PASSWORD && !hasCustomPassword && (
              <p
                role="status"
                className="mb-5 text-xs leading-relaxed text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5"
              >
                {t.admin.loginNotConfigured}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-gray-900 mb-1.5">
                  {t.admin.password}
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    id="admin-password"
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder={t.admin.passwordPlaceholder}
                    autoComplete="current-password"
                    autoFocus
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'admin-password-error' : undefined}
                    className={`w-full pl-3 pr-10 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 transition ${
                      error
                        ? 'border-red-300 focus:ring-red-500 focus:border-transparent'
                        : 'border-gray-200 focus:ring-gray-900 focus:border-transparent'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? t.admin.hidePassword : t.admin.showPassword}
                    title={showPwd ? t.admin.hidePassword : t.admin.showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {error && (
                  <p id="admin-password-error" role="alert" className="text-xs text-red-500 mt-1.5">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? t.admin.loggingIn : t.admin.login}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminLogin
