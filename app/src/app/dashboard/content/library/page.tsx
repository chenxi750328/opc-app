"use client";

import { useState } from "react";

const initialPosts = [
  { id: "1", title: "一人公司如何用 AI 实现 7×24 自动化", platform: "公众号", status: "已发布", date: "2026-07-12", views: 3200, likes: 156 },
  { id: "2", title: "从 0 到 $10K MRR：我的 SaaS 创业复盘", platform: "知乎", status: "已发布", date: "2026-07-11", views: 8500, likes: 423 },
  { id: "3", title: "为什么说独立开发者是 AI 时代最被低估的职业", platform: "小红书", status: "草稿", date: "2026-07-10", views: 0, likes: 0 },
  { id: "4", title: "5 个 AI 工具让我的内容产出提升 10 倍", platform: "Twitter", status: "已发布", date: "2026-07-09", views: 12000, likes: 567 },
  { id: "5", title: "独立开发者出海：从注册公司到全球收款", platform: "公众号", status: "审核中", date: "2026-07-08", views: 0, likes: 0 },
];

const platformColors: Record<string, string> = {
  "公众号": "bg-green-900 text-green-300",
  "知乎": "bg-blue-900 text-blue-300",
  "小红书": "bg-red-900 text-red-300",
  "Twitter": "bg-sky-900 text-sky-300",
  "抖音": "bg-pink-900 text-pink-300",
  "B站": "bg-purple-900 text-purple-300",
};

const statusColors: Record<string, string> = {
  "已发布": "bg-emerald-900 text-emerald-300",
  "草稿": "bg-slate-700 text-slate-300",
  "审核中": "bg-amber-900 text-amber-300",
};

export default function ContentLibraryPage() {
  const [posts, setPosts] = useState(initialPosts);
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? posts : posts.filter(p => p.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">📚 内容库</h1>
          <p className="text-slate-400 text-sm mt-1">多平台内容管理与分发</p>
        </div>
        <a href="/dashboard/content" className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
          ✍️ 新建内容
        </a>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {["all", "已发布", "草稿", "审核中"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded text-xs ${filter === f ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-400"}`}>
            {f === "all" ? "全部" : f}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-3">
        {filtered.map((p) => (
          <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm truncate">{p.title}</h3>
              <div className="flex gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded ${platformColors[p.platform] || "bg-slate-700"}`}>
                  {p.platform}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded ${statusColors[p.status]}`}>
                  {p.status}
                </span>
                <span className="text-xs text-slate-600">{p.date}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              {p.views > 0 && <span>👁 {p.views.toLocaleString()}</span>}
              {p.likes > 0 && <span>❤️ {p.likes}</span>}
            </div>
            <div className="flex gap-2">
              <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">编辑</button>
              {p.status === "草稿" && (
                <button onClick={() => setPosts(posts.map(x => x.id === p.id ? {...x, status: "已发布", date: new Date().toISOString().slice(0, 10)} : x))}
                  className="text-xs bg-sky-600 hover:bg-sky-500 px-3 py-1 rounded text-white">发布</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-4 gap-4">
        {[
          { label: "公众号", value: posts.filter(p => p.platform === "公众号" && p.status === "已发布").length },
          { label: "知乎", value: posts.filter(p => p.platform === "知乎" && p.status === "已发布").length },
          { label: "小红书", value: posts.filter(p => p.platform === "小红书" && p.status === "已发布").length },
          { label: "Twitter", value: posts.filter(p => p.platform === "Twitter" && p.status === "已发布").length },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xl font-bold">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label} 已发布</div>
          </div>
        ))}
      </div>
    </div>
  );
}
