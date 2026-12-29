"use client";

const stack = [
  {
    category: "AI 编码",
    tools: [
      { name: "Cursor", desc: "AI-Native IDE", status: "推荐", url: "https://cursor.sh" },
      { name: "Claude Code", desc: "终端 AI Agent", status: "推荐", url: "https://claude.ai" },
      { name: "v0 / Bolt.new", desc: "Prompt → App", status: "备选", url: "https://v0.dev" },
    ],
  },
  {
    category: "全栈开发",
    tools: [
      { name: "Next.js 16", desc: "React 全栈框架", status: "使用中", url: "https://nextjs.org" },
      { name: "Prisma 7", desc: "TypeScript ORM", status: "使用中", url: "https://prisma.io" },
      { name: "PostgreSQL", desc: "本地数据库", status: "使用中", url: "https://postgresql.org" },
      { name: "Tailwind CSS 4", desc: "Utility CSS", status: "使用中", url: "https://tailwindcss.com" },
    ],
  },
  {
    category: "AI 平台",
    tools: [
      { name: "Dify 1.4.0", desc: "AI 应用工厂", status: "使用中", url: "http://localhost:3002" },
      { name: "DeepSeek V4", desc: "大语言模型", status: "使用中", url: "https://deepseek.com" },
      { name: "n8n", desc: "工作流自动化", status: "使用中", url: "http://localhost:5678" },
    ],
  },
  {
    category: "部署 & 支付",
    tools: [
      { name: "Vercel", desc: "前端部署", status: "推荐" },
      { name: "Docker Compose", desc: "本地编排", status: "使用中" },
      { name: "LemonSqueezy", desc: "全球支付 MoR", status: "推荐" },
      { name: "WSL", desc: "Windows 开发环境", status: "使用中" },
    ],
  },
  {
    category: "设计 & 营销",
    tools: [
      { name: "Canva", desc: "AI 设计平台", status: "推荐" },
      { name: "Midjourney", desc: "AI 图像生成", status: "推荐" },
      { name: "Typefully", desc: "Twitter 内容优化", status: "备选" },
      { name: "PostHog", desc: "开源产品分析", status: "推荐" },
    ],
  },
];

const cmds = [
  { cmd: "cd ~/opc/app && npx next dev -p 3100", desc: "启动 SaaS 前端" },
  { cmd: "docker compose up -d dify-nginx", desc: "启动 Dify" },
  { cmd: "docker compose up -d n8n", desc: "启动 n8n 自动化" },
  { cmd: "npx prisma migrate dev", desc: "数据库迁移" },
  { cmd: "npx prisma studio", desc: "数据库管理界面" },
];

export default function DevStackPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">⚙️ OPC 研发面板</h1>
      <p className="text-slate-400 mb-8">一人公司技术栈全景 — 用 AI 的深度和速度替代团队规模</p>

      {/* Quick commands */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-8">
        <h2 className="font-semibold mb-3">🖥 常用命令</h2>
        <div className="space-y-2">
          {cmds.map((c) => (
            <div key={c.cmd} className="flex items-center gap-3 bg-slate-950 rounded-lg px-4 py-2">
              <code className="text-xs text-sky-300 font-mono flex-1">{c.cmd}</code>
              <span className="text-xs text-slate-500 shrink-0">{c.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tech stack by category */}
      {stack.map((cat) => (
        <div key={cat.category} className="mb-6">
          <h2 className="font-semibold mb-3 text-slate-300">{cat.category}</h2>
          <div className="grid grid-cols-2 gap-3">
            {cat.tools.map((t) => (
              <div key={t.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-lg">
                  {cat.category === "AI 编码" ? "🤖" : cat.category === "全栈开发" ? "⚛️" : cat.category === "AI 平台" ? "🧠" : cat.category === "部署 & 支付" ? "🚀" : "🎨"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{t.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      t.status === "使用中" ? "bg-emerald-900 text-emerald-300" :
                      t.status === "推荐" ? "bg-sky-900 text-sky-300" : "bg-slate-700 text-slate-400"
                    }`}>{t.status}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
