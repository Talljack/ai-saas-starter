export type PlanId = "free" | "pro" | "lifetime";
export type SkuId = "monthly" | "yearly" | "lifetime" | "credits_500";

export interface SkuDefinition {
  id: SkuId;
  mode: "subscription" | "payment";
  priceCents: number;
  currency: "usd";
  interval?: "month" | "year";
  creditsGranted: number;
  planGranted?: PlanId;
  envPriceKey: string;
  popular?: boolean;
}

export interface AiPreset {
  id: string;
  creditCost: number;
  maxTokens: number;
  temperature: number;
  systemPrompt: string;
  name: { en: string; zh: string };
  description: { en: string; zh: string };
  placeholder: { en: string; zh: string };
  samplePrompt: { en: string; zh: string };
}

export const siteConfig = {
  brand: {
    name: "AetherKit",
    slug: "ai-saas-starter",
    domain: "https://aetherkit.dev",
    supportEmail: "support@aetherkit.dev",
    twitterHandle: "@aetherkit",
    githubRepo: "https://github.com/talljack/ai-saas-starter",
  },
  /**
   * Optional feature flags — toggle any module on/off in one place.
   */
  features: {
    agentSearch: true,
    floatingAgentChat: true,
    apiKeys: true,
    storageUploads: true,
    adminConsole: true,
    newsletter: true,
  },
  agentSearch: {
    creditCost: 2,
    maxSources: 5,
    sampleQueries: {
      en: [
        "Compare Stripe vs Lemon Squeezy vs Creem for a global AI SaaS",
        "Best practices for atomic credit ledgers in Supabase Postgres",
        "How to prevent double-fulfillment in Stripe webhooks",
      ],
      zh: [
        "对比 Stripe、Creem 与 Lemon Squeezy 在出海 AI SaaS 中的优劣",
        "Supabase Postgres 如何实现高并发原子积分扣费与退款",
        "Stripe Webhook 幂等履约与终身会员防误降级最佳实践",
      ],
    },
  },
  quotas: {
    guestDailyLimit: 2,
    freeDailyLimit: 10,
    proDailyLimit: 100,
    signupBonusCredits: 50,
    maxPromptLength: 4000,
  },
  skus: {
    monthly: {
      id: "monthly",
      mode: "subscription",
      priceCents: 900,
      currency: "usd",
      interval: "month",
      creditsGranted: 1000,
      planGranted: "pro",
      envPriceKey: "STRIPE_PRICE_MONTHLY",
    },
    yearly: {
      id: "yearly",
      mode: "subscription",
      priceCents: 5900,
      currency: "usd",
      interval: "year",
      creditsGranted: 15000,
      planGranted: "pro",
      envPriceKey: "STRIPE_PRICE_YEARLY",
      popular: true,
    },
    lifetime: {
      id: "lifetime",
      mode: "payment",
      priceCents: 9900,
      currency: "usd",
      creditsGranted: 50000,
      planGranted: "lifetime",
      envPriceKey: "STRIPE_PRICE_LIFETIME",
    },
    credits_500: {
      id: "credits_500",
      mode: "payment",
      priceCents: 500,
      currency: "usd",
      creditsGranted: 500,
      envPriceKey: "STRIPE_PRICE_CREDITS_500",
    },
  } satisfies Record<SkuId, SkuDefinition>,
  presets: [
    {
      id: "saas-copy",
      creditCost: 1,
      maxTokens: 900,
      temperature: 0.7,
      systemPrompt:
        "You are a sharp B2B & indie SaaS positioning strategist. Produce crisp, direct, benefit-led landing page copy (headline, 1-sentence subtitle, 3 concrete value bullets, and 1 CTA) with zero fluff or generic buzzwords. Respond in the same language as the user's input.",
      name: { en: "Positioning & Copy", zh: "定位与文案" },
      description: {
        en: "Turn a raw product idea into sharp headline, subhead, and conversion bullets.",
        zh: "将粗糙的产品想法提炼为高转化标题、副标题与核心卖点。",
      },
      placeholder: {
        en: "Describe your product, audience, and the main problem it solves...",
        zh: "描述你的产品、目标用户以及它解决的核心痛点……",
      },
      samplePrompt: {
        en: "An AI invoice reconciler for freelance designers that matches Stripe payouts to PDF receipts in 10 seconds.",
        zh: "一款面向独立设计师的 AI 发票对账工具，10 秒内自动匹配 Stripe 收款与 PDF 凭证。",
      },
    },
    {
      id: "sql-architect",
      creditCost: 2,
      maxTokens: 1100,
      temperature: 0.2,
      systemPrompt:
        "You are a senior PostgreSQL and Supabase architect. Output clean, production-safe SQL tables with primary keys, foreign keys, useful indexes, and Row-Level Security (RLS) policies. Keep explanations concise and respond in the user's language.",
      name: { en: "Postgres Schema", zh: "数据库建模" },
      description: {
        en: "Generate normalized Supabase tables, indexes, and RLS policies from plain text.",
        zh: "用自然语言生成规范的 Supabase 表结构、索引与 RLS 权限策略。",
      },
      placeholder: {
        en: "Describe the entities, relationships, and access rules you need...",
        zh: "描述你需要的业务实体、表关系和权限隔离要求……",
      },
      samplePrompt: {
        en: "Multi-workspace webhook delivery log with retry attempts, payload hash, and owner-only RLS.",
        zh: "一个支持重试记录、请求体哈希校验和仅所有者可读 RLS 的 Webhook 投递日志表。",
      },
    },
    {
      id: "code-audit",
      creditCost: 2,
      maxTokens: 1100,
      temperature: 0.25,
      systemPrompt:
        "You are a principal full-stack security and performance reviewer. Identify concrete security risks, race conditions, or architectural bottlenecks, ranked by severity (P0, P1, P2), with minimal fixed code snippets. Respond in the user's language.",
      name: { en: "Security & Code Audit", zh: "代码安全审计" },
      description: {
        en: "Spot auth leaks, billing race conditions, and N+1 queries before production.",
        zh: "上线前排查鉴权漏洞、支付并发竞态与性能瓶颈。",
      },
      placeholder: {
        en: "Paste an API route, SQL query, or webhook handler to audit...",
        zh: "粘贴一段 API 路由、SQL 查询或 Webhook 处理逻辑进行审计……",
      },
      samplePrompt: {
        en: "Audit a Stripe webhook handler that updates user plan = 'pro' on checkout.session.completed without checking order status.",
        zh: "审计一个 Stripe Webhook：收到 checkout.session.completed 后直接把用户设为 pro，但没有校验订单幂等状态。",
      },
    },
  ] satisfies AiPreset[],
} as const;

export function getSku(sku: string): SkuDefinition | null {
  if (sku in siteConfig.skus) {
    return siteConfig.skus[sku as SkuId];
  }
  return null;
}

export function getPreset(presetId: string): AiPreset {
  return (
    siteConfig.presets.find((p) => p.id === presetId) ?? siteConfig.presets[0]
  );
}
