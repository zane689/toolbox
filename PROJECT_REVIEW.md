# 项目回顾报告：设计师工具网站（designer-tools-website）

> 回顾时间：2026-12-19
> 回顾范围：配置、源码、数据层、国际化、Git 历史、构建产物
> 结论先行：这是一个**功能可用、方向清晰，但完成度偏低且存在若干技术债**的 React 工具站原型。核心亮点是三个纯前端工具（尤其书签转换器的中文 PDF 问题排查）；主要短板是**计划 vs 实际差距大、重复代码、依赖冗余、i18n 与搜索未打通**。

---

## 一、项目概览

| 项目 | 内容 |
| --- | --- |
| 名称 | designer-tools-website（设计师工具网站） |
| 定位 | 面向设计师的在线工具站（图片压缩 / 裁剪 / 书签转换） |
| 技术栈 | React 18 + TypeScript 5 + Vite 7 + Tailwind CSS 3 + Zustand 4 + lucide-react |
| 路由 | `react-router-dom` 6，4 条路由 |
| 状态管理 | Zustand（`persist` 持久化收藏 / 搜索词） |
| 国际化 | 自研 Context，中英双语，localStorage 记忆 |
| 部署目标 | Cloudflare（规划中，仓库内**无部署配置**） |
| 版本 | 0.0.0（早期原型） |
| Git | master 分支，20+ 次提交，工作区干净，已关联 origin |

**一句话画像**：一个纯客户端、零后端、单页应用的工具集合站，所有能力都在浏览器本地完成。

---

## 二、当前实际功能

### 2.1 通用能力
- **首页**：Hero 区 + 三个特性卡片 + 工具网格（淡入 / 上滑动画）
- **分类页**：按工具分类筛选，分类按钮带图标
- **收藏页**：展示已收藏工具，空状态提示
- **顶部导航**：桌面端 / 移动端两套布局，搜索框、收藏数角标、语言切换、下拉菜单
- **搜索**：基于标题 / 描述 / 分类的实时过滤
- **收藏**：点击卡片爱心按钮，Zustand + localStorage 持久化
- **中英切换**：全站文案切换，刷新后保留语言偏好

### 2.2 三个已实现工具
| 工具 | 实现位置 | 核心逻辑 | 完成度 |
| --- | --- | --- | --- |
| 图片压缩 | `ToolDetail.tsx` 内联 | Canvas `toBlob` 按质量压缩，支持批量、拖拽上传、实时统计压缩率、单张 / 批量（JSZip 打包）下载 | 完整可用 |
| 图片裁剪 | `ToolDetail.tsx` 内联 `ImageCropperTool` | 自研 overlay：画框、拖动、四角缩放、8 种比例、JPG/PNG 输出、质量调节 | 完整可用，交互代码量大 |
| 书签转换 | `BookmarkConverter.tsx` | 解析浏览器导出的 HTML 书签树 → 可折叠预览 → 导出 PDF / DOCX | 完整可用，经历多次修复 |

> 值得注意：三个工具中**只有书签转换器被拆成独立组件**，图片压缩和裁剪都硬编码在 `ToolDetail.tsx` 单文件里（该文件 1092 行）。

---

## 三、架构与代码结构

```
src/
├── main.tsx                    # 入口：StrictMode + I18nProvider
├── App.tsx                     # 路由骨架：Navbar / Routes / Footer
├── index.css                   # Tailwind 指令 + 设计令牌（按钮/输入框/卡片样式）
├── pages/                      # 4 个页面
│   ├── Home.tsx                # 首页
│   ├── Categories.tsx          # 分类筛选
│   ├── Favorites.tsx           # 收藏
│   └── ToolDetail.tsx          # 工具详情（含压缩 + 裁剪两大工具，1092 行）
├── components/
│   ├── layout/                 # Navbar / Footer
│   └── tools/
│       ├── ToolCard.tsx        # 工具卡片（含收藏切换）
│       ├── BookmarkConverter.tsx  # 书签转换（450 行）
│       └── utils/saveAs.ts     # Blob 下载工具
├── store/useToolStore.tsx      # Zustand：工具列表、收藏、搜索、过滤
└── i18n/                       # context + zh.ts(165 行) + en.ts(164 行)
```

**架构评价**：分层清晰（页面 / 组件 / 状态 / 国际化各司其职），符合 React 常规实践；但**规划文档中的 `tools/design`、`tools/dev`、`tools/games`、`hooks`、`components/ui`(shadcn) 目录均未建立**，工具实现与页面耦合在一起。

---

## 四、计划 vs 实际（差距分析）

规划文档 `.trae/documents/designer_tools_website_plan.md` 原先把 8 个任务全部标记为 `[x]`，与实际交付不符。**2026-12-19 已收口**：删除"颜色选择器 / 字体预览 / 娱乐小游戏"等功能，规划精简为 7 个任务，勾选按真实交付修正。

| 规划任务 | 当前标记 | 实际情况 |
| --- | --- | --- |
| 1. 项目初始化 | `[x]` | 完成 |
| 2. 首页与导航 | `[x]` | 完成 |
| 3. 工具分类系统 | `[x]` | 完成 |
| 4. 集成实用工具（压缩 / 裁剪 / 书签转换） | `[x]` | 三个工具全部落地 |
| 5. 搜索 / 收藏 / 性能优化 | `[x]` | 搜索与收藏完成；i18n 搜索 bug 已修，docx 已按需加载 |
| 6. 响应式 / 跨浏览器 | `[ ]` | 响应式完成；无跨浏览器测试记录 |
| 7. 部署到 Cloudflare + SEO | `[ ]` | 基础 SEO 已补齐；未部署，仅有本地 `dist/` 产物 |

**结论**：收口后规划聚焦三个真实工具，真实完成度约 **5 / 7 个任务**；未完成的是跨浏览器验证（任务 6）与 Cloudflare 部署（任务 7）。被删除的功能（颜色选择器 / 字体预览 / 小游戏）不再计入范围。

---

## 五、关键技术决策与踩坑记录

仓库里的 `debug-pdf-download-fail.md` 完整记录了一次**教科书级的 bug 排查**，是本项目最有价值的技术资产：

- **症状**：书签转 PDF 点击后看似"无反应"，实为 `PDF 生成失败: _this.font.createSubset is not a function`。
- **排查**：用 puppeteer-core + 本地 Chrome 150 复现，逐一排除 5 个假设（Vite 拦截字体、fetch 太慢、下载策略、事件未绑定等），最终定位为 `pdf-lib@1.17.1 + @pdf-lib/fontkit@1.1.1` 解析 WenQuanYi Micro Hei TTC 字体时 `createSubset` 方法缺失。
- **修复**：**放弃 pdf-lib 嵌字体方案**，改用隐藏 iframe + 浏览器原生 `print()`（打印到 PDF），彻底零字体依赖，中文交由系统字体栈处理。
- **验证**：真实渲染导出 123635 字节 PDF，`pdftotext` 提取的中英文、缩进、嵌套文件夹全部正确。

Git 历史也印证了这条主线：从 jsPDF → pdf-lib → 嵌入 Noto Sans SC → 换 TTC 字体 → 注册 fontkit → 最终切到 print-to-PDF，前后 **6+ 次提交**才收敛。

**这是一次正确的架构级止损**：从"在库里硬啃中文字体嵌入"转向"借浏览器原生能力"，既解决了问题又减少了依赖负担。

---

## 六、构建与依赖健康度

生产构建**通过**（`npm run build`）：1481 个模块，1.4s 完成。

| 产物 | 大小 | gzip |
| --- | --- | --- |
| `index.js` | 586 KB | 176 KB |
| `jszip.min.js` | 97 KB | 30 KB |
| `index.css` | 22 KB | 4.75 KB |

**问题与风险**：
1. **主 bundle 586 KB 超过 500 KB 警告线**。`docx` 体积较大；JSZip 虽已做动态 import 拆包，但首屏仍偏重。
2. **依赖冗余（3 个未使用包）**：
   - `pdf-lib` / `@pdf-lib/fontkit`：PDF 方案切换后已不再引用，但保留在 `package.json`；
   - `@fontsource/noto-sans-sc`：4.9MB 字体文件已从仓库删除，包仍在；
   - `@types/jszip`（jszip 自身带类型，可评估是否多余）。
3. **Browserslist 数据过期 8 个月**（构建警告），建议 `npx update-browserslist-db@latest`。
4. **Vite 版本反复横跳**：Git 历史显示 5.4 → 6.0 → 8.1.5 → 回落到 7.x，最终锁定 `^7.0.0`（实际 7.3.6）。说明部署兼容性踩过坑，建议锁定版本并加 `engines` 约束。
5. **lint 脚本配置但缺少 eslint 配置文件**（仓库未见 `.eslintrc*`），`npm run lint` 大概率无法直接运行。

---

## 七、代码质量问题（客观清单）

1. **重复代码**：`toolLabel()` 与 `getToolCategoryKey()` 两个映射函数在 `Home.tsx`、`Categories.tsx`、`Favorites.tsx` 三处**逐字重复**。应抽取为共享工具 / 配置。
2. **i18n 与搜索未打通（真实 bug）**：Zustand 中 `mockTools` 的 title/description/category 是**中文硬编码**，而界面显示的是 i18n 文案。切到英文后，搜索 `compress` 搜不到"图片压缩"（因为过滤的是中文源数据）。
3. **persist 持久化范围过大**：`persist` 默认把整个 state（含 `tools` 数组）写入 localStorage。这会导致**旧工具列表被固化**，未来新增工具时，老用户的本地缓存可能覆盖新默认值。建议只持久化 `favorites`。
4. **巨型组件**：`ToolDetail.tsx` 1092 行，压缩与裁剪两套复杂逻辑内联，维护与测试成本高，应拆分为独立工具组件。
5. **去重化 SKU**：三个工具的分类、标题、描述在 store（中文）与 i18n（双语）中**各存一份**，是上述重复与不一致的根源，建议统一为一份带 i18n key 的工具配置源。
6. **无自动化测试**：规划中列了 TR-1.1 等测试要求，但仓库无测试文件；仅 PDF 修复时做过一次性的 puppeteer 验证。

---

## 八、建议的下一步（按优先级）

**P0 — 止损与一致性**
1. 卸载 3 个未使用依赖，更新 Browserslist，补 eslint 配置让 `lint` 可跑。
2. 统一工具数据源为一份 i18n-aware 配置，修复"英文状态下搜索失效"的 bug。
3. `persist` 收窄为只持久化 `favorites`（用 `partialize`）。

**P1 — 结构优化**
4. 抽取 `toolLabel` / `getToolCategoryKey` 为共享模块；把压缩、裁剪拆成独立组件文件。
5. 对 `docx` 做路由级懒加载，压首屏体积；给 Vite 加 `manualChunks` 与版本锁定。

**P2 — 补齐定位（2026-12-19 已执行）**
6. ~~明确取舍~~ **已收口**：删除颜色选择器 / 字体预览 / 小游戏等未实现功能，规划精简为 7 个任务，勾选与真实交付一致。
7. 补最小测试（13 个单测，已通过）与基础 SEO（title/description/og/favicon，随语言切换），**已完成**；Cloudflare 部署**待办**（用户指示暂不提交/部署）。

---

## 九、总体评价

| 维度 | 评分 | 说明 |
| --- | --- | --- |
| 功能可用性 | ★★★★☆ | 三个工具均可实际使用，书签转换解决真实痛点 |
| 架构清晰度 | ★★★☆☆ | 分层合理，但工具与页面耦合、配置重复 |
| 代码质量 | ★★☆☆☆ | 重复多、巨型组件、i18n/搜索 bug、依赖冗余 |
| 工程完备度 | ★★☆☆☆ | 无测试、无 lint 配置、无部署配置、无 SEO |
| 文档与排障 | ★★★★☆ | 规划文档 + PDF 排障记录详实，是亮点 |
| **综合** | **★★★☆☆** | **可用 prototype，距离可维护 / 可上线产品仍有明显差距** |

**最终判断**：项目证明了"纯前端工具类站点"这条路径可行，三个工具是真的能用的；但当前更像一个**功能验证原型**——技术债集中在"重复代码 / 状态持久化 / i18n 一致性"三处。建议先做 P0 的止损与一致性修复，再决定是补齐工具矩阵还是精简规划收口。
