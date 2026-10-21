"use client";

import { useEffect, useState, useCallback } from "react";

interface Project { id: string; name: string; aiCalls: number; createdAt: string; }
interface ApiKey { id: string; key: string; createdAt: string; }
interface User { id: string; email: string; name: string | null; plan: string; createdAt: string; }

const quickLinks = [
  { label: "AI 对话", href: "/dashboard/ai", desc: "基于 DeepSeek", emoji: "🤖" },
  { label: "内容创作", href: "/dashboard/content", desc: "AI 写作 + 变现", emoji: "✍️" },
  { label: "自动化", href: "/dashboard/automation", desc: "n8n 工作流", emoji: "⚡" },
  { label: "内容库", href: "/dashboard/content/library", desc: "多平台管理", emoji: "📚" },
  { label: "自媒体", href: "/dashboard/media", desc: "账号矩阵运营", emoji: "📱" },
  { label: "跨境电商", href: "/dashboard/ecommerce", desc: "选品 + Listing", emoji: "🌏" },
  { label: "API 文档", href: "/dashboard/dev", desc: "开发者工具", emoji: "🔧" },
  { label: "研发面板", href: "/dashboard/stack", desc: "技术栈管理", emoji: "⚙️" },
];

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const [sRes, pRes, kRes] = await Promise.all([
      fetch("/api/auth/session"),
      fetch("/api/projects"),
      fetch("/api/keys"),
    ]);
    if (sRes.ok) setUser(await sRes.json());
    if (pRes.ok) setProjects(await pRes.json());
    if (kRes.ok) setKeys(await kRes.json());
    setLoading(false);
  }, []);

  // fetchAll awaits network I/O before any setState — the rule's sync-body
  // heuristic doesn't see through the async boundary.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void fetchAll(); }, [fetchAll]);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (res.ok) { setNewName(""); await fetchAll(); }
  }
  async function deleteProject(id: string) { await fetch(`/api/projects/${id}`, { method: "DELETE" }); await fetchAll(); }
  async function createKey() { const r = await fetch("/api/keys", { method: "POST" }); if (r.ok) await fetchAll(); }
  async function deleteKey(id: string) { await fetch(`/api/keys/${id}`, { method: "DELETE" }); await fetchAll(); }

  if (loading) return <div className="max-w-4xl mx-auto px-6 py-24 text-center text-slate-500">加载中...</div>;
  if (!user) return <div className="max-w-4xl mx-auto px-6 py-24 text-center text-slate-500">请先登录</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-bold">控制台</h1>
          <p className="text-slate-400 text-sm">欢迎回来，{user.name || user.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs bg-sky-900 text-sky-300 px-3 py-1 rounded-full">{user.plan.toUpperCase()} 计划</span>
          <form action="/api/auth/logout" method="POST">
            <button className="text-sm text-slate-400 hover:text-slate-200">退出登录</button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-8">
        {quickLinks.map((item) => (
          <a key={item.href} href={item.href} className="bg-slate-900 border border-slate-800 hover:border-sky-700 rounded-xl p-4 transition-colors">
            <div className="font-semibold text-sm">{item.emoji} {item.label}</div>
            <div className="text-xs text-slate-500 mt-1">{item.desc}</div>
          </a>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-3xl font-bold">{projects.length}{user.plan === "free" && <span className="text-base text-slate-600 font-normal"> / 3</span>}</p>
          <p className="text-sm text-slate-400 mt-1">项目</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-3xl font-bold">{keys.length}{user.plan === "free" && <span className="text-base text-slate-600 font-normal"> / 1</span>}</p>
          <p className="text-sm text-slate-400 mt-1">API 密钥</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-3xl font-bold">{new Date(user.createdAt).toLocaleDateString("zh-CN")}</p>
          <p className="text-sm text-slate-400 mt-1">注册时间</p>
        </div>
      </div>

      {user.plan === "free" && (
        <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-4 mb-8 flex justify-between items-center">
          <div><p className="font-semibold text-sky-300">免费计划</p><p className="text-sm text-slate-400">最多 3 个项目 · 1 个 API 密钥</p></div>
          <a href="/pricing" className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold shrink-0">升级 Pro</a>
        </div>
      )}

      <div className="mb-10">
        <form onSubmit={createProject} className="flex gap-3 mb-4">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="项目名称..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-sky-500 text-sm" />
          <button type="submit" className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">+ 新建项目</button>
        </form>
        <div className="space-y-3">
          {projects.length === 0 ? <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500">还没有项目。在上方输入名称创建第一个 SaaS 项目。</div> : projects.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
              <div><p className="font-medium">{p.name}</p><p className="text-xs text-slate-500">AI 调用: {p.aiCalls} 次</p></div>
              <button onClick={() => deleteProject(p.id)} className="text-xs text-red-500 hover:text-red-400">删除</button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">API 密钥</h2>
          <button onClick={createKey} className="text-sm bg-sky-500 hover:bg-sky-400 px-4 py-1.5 rounded-lg">+ 生成密钥</button>
        </div>
        {keys.length === 0 ? <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-sm">暂无 API 密钥</div> : keys.map((k) => (
          <div key={k.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between items-center mt-2">
            <code className="text-sm text-sky-300 font-mono">{k.key}</code>
            <button onClick={() => deleteKey(k.id)} className="text-xs text-red-500 hover:text-red-400">删除</button>
          </div>
        ))}
      </div>
    </div>
  );
}
