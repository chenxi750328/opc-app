"use client";

import { useState } from "react";

const accounts = [
  { platform: "公众号", followers: 3200, posts: 45, avgReads: 1200, trend: "+12%" },
  { platform: "小红书", followers: 5800, posts: 89, avgReads: 3400, trend: "+28%" },
  { platform: "知乎", followers: 2100, posts: 32, avgReads: 8500, trend: "+15%" },
  { platform: "抖音", followers: 12000, posts: 156, avgReads: 23000, trend: "+45%" },
  { platform: "Twitter", followers: 890, posts: 67, avgReads: 560, trend: "+8%" },
];

const schedulerItems = [
  { id: "1", title: "AI 工具推荐合集", platform: "小红书", time: "周一 10:00", status: "待发布" },
  { id: "2", title: "一人公司 SaaS 复盘", platform: "知乎", time: "周三 20:00", status: "已发布" },
  { id: "3", title: "独立开发者出海指南", platform: "公众号", time: "周五 08:00", status: "草稿" },
];

export default function MediaPage() {
  const [activeTab, setActiveTab] = useState<"accounts" | "schedule" | "analytics">("accounts");

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">📱 自媒体运营</h1>
      <p className="text-slate-400 mb-6">一人管理多平台账号矩阵 — 内容排期 · 数据分析 · AI 辅助</p>

      <div className="flex gap-1 bg-slate-900 rounded-lg p-1 mb-6 w-fit">
        {(["accounts", "schedule", "analytics"] as const).map((t) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm ${activeTab === t ? "bg-sky-600 text-white" : "text-slate-400"}`}>
            {t === "accounts" ? "📊 账号矩阵" : t === "schedule" ? "📅 内容排期" : "📈 增长分析"}
          </button>
        ))}
      </div>

      {activeTab === "accounts" && (
        <div className="grid grid-cols-3 gap-4">
          {accounts.map((a) => (
            <div key={a.platform} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="font-semibold text-lg mb-3">{a.platform}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">粉丝</span><span>{a.followers.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">内容数</span><span>{a.posts}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">平均阅读</span><span>{a.avgReads.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">增长</span><span className="text-green-400">{a.trend}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "schedule" && (
        <div className="space-y-3">
          {schedulerItems.map((s) => (
            <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
              <span className="text-2xl">{s.platform === "小红书" ? "📕" : s.platform === "知乎" ? "🔷" : "💬"}</span>
              <div className="flex-1">
                <h3 className="font-medium">{s.title}</h3>
                <div className="flex gap-2 mt-1 text-xs text-slate-500">
                  <span>{s.platform}</span>
                  <span>·</span>
                  <span>{s.time}</span>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${s.status === "已发布" ? "bg-emerald-900 text-emerald-300" : "bg-amber-900 text-amber-300"}`}>
                {s.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-4">
          {accounts.map((a) => (
            <div key={a.platform} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between mb-2">
                <span className="font-medium">{a.platform}</span>
                <span className="text-sm text-slate-400">{a.followers.toLocaleString()} 粉丝</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full"
                  style={{ width: `${Math.min(100, (a.avgReads / a.followers) * 100)}%` }} />
              </div>
              <div className="text-xs text-slate-500 mt-1">互动率: {((a.avgReads / a.followers) * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
