import type { ReactNode } from 'react'
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Categories from './pages/Categories'
import ToolDetail from './pages/ToolDetail'
import Favorites from './pages/Favorites'
import Admin from './pages/Admin'
import AdminLogin from './pages/AdminLogin'
import { useAdminAuth } from './store/useAdminAuth'
import { useSeo } from './hooks/useSeo'
import { useJsonLd } from './hooks/useJsonLd'

/** 前台布局：站点导航栏 + 内容 + 页脚 */
function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

/** 管理后台鉴权守卫：未登录时跳转登录页 */
function RequireAdmin({ children }: { children: ReactNode }) {
  const authed = useAdminAuth((s) => s.authed)
  if (!authed) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  // 全局单点同步 SEO：随路由 / 语言变化更新 title / description / og / canonical
  useSeo()
  useJsonLd()
  return (
    <Routes>
      {/* 管理后台使用独立布局（自带导航栏），不套前台导航与页脚 */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <Admin />
          </RequireAdmin>
        }
      />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/tool/:id" element={<ToolDetail />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  )
}

export default App
