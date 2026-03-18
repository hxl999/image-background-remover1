# BG Remover — MVP 需求文档

## 1. 产品概述

一个在线AI抠图工具网站。用户上传图片，AI自动去除背景，返回透明PNG供下载。

- 目标用户：电商卖家、设计师、社媒运营、个人用户
- 核心价值：免费、快速、无需注册即可体验
- 语言：英文优先

## 2. 技术架构

```
用户浏览器
  ↓ 上传图片
Cloudflare Pages (Next.js 静态站)
  ↓ API请求
Cloudflare Workers (代理层)
  ↓ 转发
Remove.bg API (抠图处理)
  ↓ 返回结果
用户浏览器 (下载透明PNG)
```

- 前端：Next.js + Tailwind CSS，部署到 Cloudflare Pages
- 后端：Cloudflare Workers 作为 API 代理（隐藏 Remove.bg API Key）
- 存储：无。图片纯内存处理，不落盘不存储
- 域名：待定

## 3. MVP 核心功能

### 3.1 首页/落地页
- Hero区域：标题 + 副标题 + 上传区域
- 标题示例："Remove Image Background in Seconds — Free & Fast"
- 上传区域支持：点击上传 + 拖拽上传
- 支持格式：JPG、PNG、WebP
- 文件大小限制：10MB
- 下方展示 Before/After 示例图（3-4组）

### 3.2 抠图流程
- 用户上传图片 → 显示处理中动画
- 前端将图片发送到 Cloudflare Worker
- Worker 调用 Remove.bg API（`/v1.0/removebg`）
- 返回处理后的透明PNG
- 前端展示 Before/After 对比（左右滑动对比）
- 提供下载按钮

### 3.3 下载
- 免费用户：标准分辨率（最大 625×400）
- 下载格式：PNG（透明背景）
- 无水印

### 3.4 使用限制（MVP阶段简化）
- 基于 IP + localStorage 限制：每天5张免费
- 超出后提示"今日免费额度已用完，明天再来"
- MVP 暂不做付费，先跑通流程和SEO

## 4. 页面结构

```
/                  首页（落地页 + 上传功能）
/remove            处理结果页（上传后跳转）
/about             关于页面
/privacy           隐私政策
/terms             服务条款
```

MVP 只需这5个页面。

## 5. SEO 要求

- 每个页面有独立的 title、description、og 标签
- 首页主词：`image background remover`, `remove background from image`
- 结构化数据：SoftwareApplication schema
- sitemap.xml + robots.txt
- 页面加载速度 < 2秒（Cloudflare CDN 保障）

## 6. UI/UX 要求

- 风格：简洁现代，白色为主，蓝色强调色
- 移动端适配（响应式）
- 上传区域要大且醒目
- 处理过程有明确的加载状态
- Before/After 对比用滑动条交互
- CTA按钮突出（上传、下载）

## 7. Remove.bg API 集成

- 端点：`https://api.remove.bg/v1.0/removebg`
- 请求方式：POST，multipart/form-data
- 参数：`image_file`（文件）或 `image_url`（URL）
- 返回：PNG 二进制数据
- API Key 存储在 Cloudflare Workers 环境变量中
- 免费额度：50张/月（初期够用）
- 错误处理：API 超时、额度用完、文件格式错误等

## 8. Cloudflare Workers 代理逻辑

```
POST /api/remove-bg
├── 接收前端上传的图片（FormData）
├── 校验文件类型和大小
├── 转发到 Remove.bg API
├── 返回处理后的 PNG 给前端
└── 错误处理（超时、限额、格式错误）
```

不存储任何数据，纯转发。

## 9. 非功能需求

- 性能：上传到返回结果 < 10秒
- 安全：API Key 不暴露给前端，CORS 配置正确
- 隐私：不存储用户图片，隐私政策明确说明
- 可用性：99.9%（依赖 Cloudflare + Remove.bg SLA）

## 10. 后续迭代（非MVP）

- 付费系统（Stripe/LemonSqueezy）
- 批量处理
- 自定义背景颜色/图片替换
- HD 高清输出
- 用户账号系统
- 多语言支持
- 自建模型替代 Remove.bg（降低成本）

## 11. 开发计划

- Day 1-2：项目初始化 + 首页UI + 上传组件
- Day 3-4：Cloudflare Worker + Remove.bg API 集成
- Day 5-6：结果展示页 + Before/After 对比 + 下载
- Day 7：SEO优化 + 隐私/条款页 + 部署上线

## 12. 需要准备的凭证

- Remove.bg API Key（https://www.remove.bg/api 注册）
- Cloudflare 账号 + API Token（Pages 编辑权限）
- GitHub 仓库（代码托管 + Cloudflare Pages 自动部署）
- 域名（GoDaddy/Namecheap 购买，Cloudflare DNS 管理）
