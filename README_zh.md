<div align="center">

# ai-saas-starter

**把 AI SaaS 的上线周期从数周压缩到几天——基于 Next.js 16、Vercel AI SDK 7、Supabase RLS、Stripe + Creem 与 AI 原生工程 Skills 的单文件配置化建站模板。**

[English](./README.md) | **简体中文**

[![CI](https://github.com/Talljack/ai-saas-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/Talljack/ai-saas-starter/actions/workflows/ci.yml)
[![Next.js 16.5](https://img.shields.io/badge/Next.js-16.5-000000?style=flat&logo=next.js)](https://nextjs.org)
[![AI SDK 7](https://img.shields.io/badge/Vercel_AI_SDK-7.1-111111?style=flat)](https://sdk.vercel.ai)
[![pnpm](https://img.shields.io/badge/pnpm-9+-f69220?style=flat&logo=pnpm&logoColor=white)](https://pnpm.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-222222?style=flat)](./LICENSE)

[1 分钟快速上手](#-1-分钟快速上手) · [开箱包含模块](#-开箱包含模块) · [定制改造清单](#-定制改造清单) · [AI 原生工程规范](#-ai-原生工程规范)

</div>

<p align="center">
  <img src="./public/images/hero-prism.jpg" alt="ai-saas-starter 纯黑曜石质感视觉主图" width="100%" />
</p>

> [!TIP]
> **零密钥 Demo 模式**：克隆后无需配置 Supabase、Stripe 或任何大模型 Key，直接 `pnpm install && pnpm dev` 即可在本地完整体验流式 AI 工作台、Agent 联网搜索、右下角悬浮对话与支付预览流程。

## 开箱包含模块

| 模块                        | 开箱即得能力                                                                                                                                                                                                                                                                                                      |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **单文件配置中心**          | 在 [`src/config/site.ts`](./src/config/site.ts) 统一管理品牌名、Logo/动态图标（`src/app/icon.tsx`）、明暗主题、中英双语、登录方式、支付商（`stripe` \| `creem`）、可选统计、定价 SKU、AI 预设、更新日志与 12 个功能开关。                                                                                         |
| **AI 工作台 / 搜索 / 对话** | 基于 **Vercel AI SDK 7** 支持 OpenAI / Anthropic / Google Gemini 流式生成；可选多步 **Agent 联网搜索**（`/search` + Tavily）、全局 **右下角悬浮 Agent Chat**、防 XSS Markdown 渲染与代码复制、云端生成历史（`/api/generations`）。                                                                                |
| **原子积分账本与风控**      | Postgres `FOR UPDATE` 行锁 RPC 强制校验每日额度（Free 10 次/天、Pro/Lifetime 100 次/天），内置输入防注入护栏、滑动窗口限流与流式失败自动退还积分。                                                                                                                                                                |
| **双支付闭环**              | 统一 `POST /api/checkout` 支持 **Stripe**（动态 `price_data` 兜底 + 优惠码）与 **Creem MoR**（全球自动代扣税），幂等 Webhook 履约、续费周期积分发放、`.neq("plan", "lifetime")` 终身会员防误降级、账单门户（`pnpm stripe:portal`）与销号自动退订。                                                                |
| **Supabase 全栈套件**       | 版本化迁移（[`supabase/migrations/`](./supabase/migrations/20250101000000_init.sql)）与 `supabase/schema.sql` 1:1 校验同步，列级 `profiles` UPDATE RLS、`service_role` 独占积分 RPC、Realtime 实时积分同步、按用户隔离的 Storage 上传、SHA-256 个人 API Key（`/api/v1/generate`）与安全默认拒绝的 `/admin` 后台。 |
| **SEO / GEO 与邮件**        | 本地 Markdown SSG 博客（`/blog`、`content/blog/*.md`）、动态 `/llms.txt` 与 `/llms-full.txt`、`opengraph-image.tsx`、`sitemap.ts`、`robots.ts`、`Article`/`SoftwareApplication` JSON-LD、Resend 黑白事务性 HTML 邮件模板，以及受 Cookie 同意控制的按需统计（GA4 / Plausible / Umami / Clarity）。                 |

## 系统架构

```mermaid
flowchart LR
  U["浏览器 / CLI"] --> P["Next.js 16 Proxy & 路由"]
  P --> G["输入护栏 + 滑动限流"]
  G --> DB["Supabase Postgres (RLS + 原子积分 RPC)"]
  G --> AI["Vercel AI SDK 7 (OpenAI / Claude / Gemini)"]
  P --> PAY["Stripe / Creem Webhooks"]
  PAY --> DB
  PAY --> MAIL["Resend 事务性邮件"]
```

## 1 分钟快速上手

环境要求：**Node.js `>= 22`** 与 **`pnpm >= 9`**（仓库 `preinstall` 强制拦截 `npm` / `yarn`）。

### 方式 A — 通过内置 CLI 一键生成新 SaaS 项目（`create-ai-saas`）

```bash
git clone https://github.com/Talljack/ai-saas-starter.git
cd ai-saas-starter
pnpm install

# 交互式脚手架向导
pnpm scaffold

# 或非交互一行生成（适合 AI Agent / CI 调用）
pnpm scaffold -- ../acme-ai \
  --name AcmeAI \
  --domain https://acmeai.dev \
  --email support@acmeai.dev \
  --billing stripe \
  --disable agentSearch,storageUploads \
  --yes
```

### 方式 B — 直接在当前仓库本地运行

```bash
pnpm install
pnpm dev            # 以零密钥 Demo 模式启动在 http://localhost:3000
pnpm env:check      # 一键诊断 7 大集成当前是 LIVE 还是 DEMO 状态
pnpm verify         # 5 道门禁：安全审计 + 严格 0 警告 Biome + TS + 14 项单测 + Next 16 构建
pnpm test:smoke     # 对运行中的服务执行 HTTP 路由与 API 契约冒烟测试
```

## 目录结构

```text
ai-saas-starter/
├── .agents/skills/          # 4 套项目内建 AI Skills（UI、架构、实现、克隆改造）
├── .github/workflows/       # 4-Job GitHub Actions CI + Dependabot + PR 模板
├── content/blog/            # 本地 Markdown SSG 博客文章目录
├── scripts/                 # create-saas.mjs CLI、bootstrap.mjs、verify.mjs、check-env.mjs、smoke-test.mjs
├── src/
│   ├── app/                 # Next.js 16 App Router 页面、API 路由、/llms.txt、/opengraph-image
│   ├── components/          # 纯黑曜石/浅色组件、LiveWorkbench、AgentSearch、Pricing、Dashboard
│   ├── config/site.ts       # 品牌、定价 SKU、AI 预设与 12 个功能开关的单一配置源
│   ├── lib/                 # AI SDK 7、env.ts (Zod 4)、积分账本、Stripe/Creem、邮件、双语、统计
│   └── proxy.ts             # Next.js 16 请求代理（刷新 Supabase SSR Cookie）
├── supabase/                # 版本化迁移、同步 schema.sql、seed.sql、config.toml
├── tests/core.test.ts       # 14 项 Node 原生单元测试（双语对齐、账本、Webhook、CLI、护栏）
├── AGENTS.md                # AI 编程代理工程契约（同时软链为 CLAUDE.md）
└── biome.json               # 严格 0 警告 Biome 2 检查与格式化配置
```

## 定制改造清单

把模板改成你自己的 AI SaaS 只需 5 步：

1. **一键换品牌**：执行 `pnpm scaffold`（生成到新目录）或 `pnpm bootstrap -- --name AcmeAI --domain https://acmeai.dev`（原地改名）。所有 `localStorage` 与 Cookie Key 会自动继承 `siteConfig.brand.slug`。
2. **裁剪与配置**：修改 [`src/config/site.ts`](./src/config/site.ts)——关闭不需要的 `features` 开关，选定 `billing.provider`（`stripe` 或 `creem`），替换为你的 `presets` 与 `skus`。
3. **替换双语文案**：同步更新 [`src/lib/i18n/en.ts`](./src/lib/i18n/en.ts) 与 [`src/lib/i18n/zh.ts`](./src/lib/i18n/zh.ts)（`pnpm test` 强制校验中英键名 100% 对齐）。
4. **接入真实服务**：复制 `.env.example` 为 `.env.local`，填入 Supabase / 大模型 / Stripe 或 Creem 密钥，运行 `pnpm env:check` 检查并在 Supabase 执行 [`supabase/migrations/20250101000000_init.sql`](./supabase/migrations/20250101000000_init.sql)。
5. **验收并部署**：运行 `pnpm verify`（0 报错、0 警告）后直接部署到 Vercel。

<details>
<summary>展开查看环境变量清单与 5 道验收门禁</summary>

复制 [`.env.example`](./.env.example) 为 `.env.local`，按需填写：

- **Supabase**：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`
- **大模型（任选其一）**：`OPENAI_API_KEY`、`ANTHROPIC_API_KEY` 或 `GOOGLE_GENERATIVE_AI_API_KEY`
- **支付**：`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`（或 `CREEM_API_KEY` + `CREEM_WEBHOOK_SECRET`）
- **可选扩展**：`TAVILY_API_KEY`（联网搜索）、`RESEND_API_KEY`（邮件）、`CRON_SECRET` + `ADMIN_EMAILS`，以及 `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` / `NEXT_PUBLIC_UMAMI_WEBSITE_ID` / `NEXT_PUBLIC_CLARITY_PROJECT_ID`

执行 `pnpm verify` 会依次通过 5 道自动化门禁：

1. 静态安全与反模式审计（`scripts/verify.mjs`——禁止 `transition-all`，校验 Webhook 防线与 SQL 同步）
2. 严格 Biome 2 Lint 与格式化检查（`biome check --error-on-warnings .`）
3. TypeScript 类型检查（`tsc --noEmit`）
4. 14 项 Node 原生单元测试（`pnpm test`）
5. Next.js 16 Turbopack 生产构建（`next build`）

</details>

## AI 原生工程规范

仓库内置 [`AGENTS.md`](./AGENTS.md)（软链为 [`CLAUDE.md`](./CLAUDE.md)）及 `.agents/skills/` 下 4 套项目级 Skills，让 Claude Code、Codex、Cursor、Antigravity 自动遵循统一架构与 0 警告红线：

- [`saas-clone-and-launch`](./.agents/skills/saas-clone-and-launch/SKILL.md) — 6 步确定性清单：把模板快速改造成你的细分领域 AI SaaS
- [`saas-ui-design`](./.agents/skills/saas-ui-design/SKILL.md) — 纯黑曜石/浅色设计 Token、WCAG AA 对比度与 390px 移动端适配规范
- [`saas-architecture-design`](./.agents/skills/saas-architecture-design/SKILL.md) — 零冗余功能边界、Supabase 列级 RLS 与支付防线设计
- [`saas-feature-implementation`](./.agents/skills/saas-feature-implementation/SKILL.md) — Next.js 16 / AI SDK 7 / Zod 4 路由实现模板与 5 门禁验收流程

## 参与贡献与开源协议

欢迎提交 Issue 与 Pull Request，代码规范与提交格式请参考 [CONTRIBUTING.md](./CONTRIBUTING.md)。

本项目基于 [MIT License](./LICENSE) 开源。
