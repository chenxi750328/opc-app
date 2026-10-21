import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "¥0",
    period: "永久免费",
    cta: "开始使用",
    href: "/login",
    highlight: false,
    features: [
      "最多 3 个项目",
      "1 个 API 密钥",
      "100 次 AI 调用/月",
      "基础 AI 对话",
      "社区支持",
    ],
    missing: ["自定义域名", "优先 AI 响应", "专属支持"],
  },
  {
    name: "Pro",
    price: "¥99",
    period: "/月",
    cta: "升级 Pro",
    href: process.env.NEXT_PUBLIC_LEMONSQUEEZY_PRO || "/login?plan=pro",
    highlight: true,
    features: [
      "无限项目",
      "10 个 API 密钥",
      "5,000 次 AI 调用/月",
      "优先 AI 响应队列",
      "自定义域名绑定",
      "邮件支持",
    ],
    missing: ["专属客户经理"],
  },
  {
    name: "Enterprise",
    price: "¥499",
    period: "/月",
    cta: "联系销售",
    href: process.env.NEXT_PUBLIC_LEMONSQUEEZY_ENT || "/login?plan=enterprise",
    highlight: false,
    features: [
      "无限项目 & 密钥",
      "50,000 次 AI 调用/月",
      "专属 AI 模型微调",
      "私有化部署可选",
      "自定义域名 + SSL",
      "7×24 专属支持",
      "SLA 99.9% 保障",
    ],
    missing: [],
  },
];

export default function PricingPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <div className="text-center mb-14">
        <h1 className="text-4xl font-bold mb-4">简单透明的定价</h1>
        <p className="text-lg text-slate-400 max-w-xl mx-auto">
          从免费开始，按需升级。所有计划都包含 AI 对话、项目管理、API 接入能力。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-8 flex flex-col ${
              plan.highlight
                ? "border-sky-500 bg-sky-500/5 ring-1 ring-sky-500"
                : "border-slate-800 bg-slate-900"
            }`}
          >
            <h2 className="text-xl font-bold mb-1">{plan.name}</h2>
            <div className="mb-6">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className="text-slate-400 ml-1">{plan.period}</span>
            </div>

            <Link
              href={plan.href}
              className={`text-center py-3 rounded-lg font-semibold mb-8 ${
                plan.highlight
                  ? "bg-sky-500 hover:bg-sky-400 text-white"
                  : "border border-slate-700 hover:border-slate-500 text-slate-200"
              }`}
            >
              {plan.cta}
            </Link>

            <ul className="space-y-3 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="text-sky-400 mt-0.5 shrink-0">✓</span>
                  {f}
                </li>
              ))}
              {plan.missing.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="mt-0.5 shrink-0">—</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-slate-600 mt-12">
        支付由 LemonSqueezy 安全处理。支持支付宝、微信、Visa/Mastercard。
        <br />
        随时可升级或降级，差额按比例退款。
      </p>
    </div>
  );
}
