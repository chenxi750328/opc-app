"use client";

import { useState } from "react";

const products = [
  { id: "1", name: "一人公司启动手册", type: "电子书", price: 99, sales: 234, desc: "从 0 到 1 的全流程指南" },
  { id: "2", name: "AI 写作 Prompt 模板库", type: "模板", price: 49, sales: 567, desc: "100+ 直接可用的提示词" },
  { id: "3", name: "SaaS 定价策略指南", type: "电子书", price: 79, sales: 156, desc: "阶梯定价 & 变现方法论" },
  { id: "4", name: "Notion 内容日历模板", type: "模板", price: 29, sales: 892, desc: "多平台内容排期系统" },
  { id: "5", name: "独立开发者出海实战", type: "课程", price: 199, sales: 89, desc: "从注册公司到全球收款" },
  { id: "6", name: "AI 视频脚本生成器", type: "工具", price: 39, sales: 445, desc: "一键生成短视频文案" },
];

const platforms = [
  { name: "知识星球", icon: "🌟", desc: "社群订阅 · 按月收费" },
  { name: "小报童", icon: "📰", desc: "Newsletter · 专栏付费" },
  { name: "Gumroad", icon: "🛒", desc: "全球数字产品分发" },
  { name: "小红书", icon: "📕", desc: "笔记带货 · 品牌种草" },
  { name: "抖音", icon: "🎵", desc: "短视频带货 · 直播" },
  { name: "公众号", icon: "💬", desc: "深度内容 · 赞赏收入" },
];

export default function ContentDashboard() {
  const [activeTab, setActiveTab] = useState<"products" | "platforms" | "analytics">("products");
  const totalRevenue = products.reduce((s, p) => s + p.price * p.sales, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">💰 内容变现</h1>
          <p className="text-slate-400 text-sm mt-1">数字产品 · 知识付费 · 多平台分发</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "产品数", value: products.length },
          { label: "总销量", value: products.reduce((s, p) => s + p.sales, 0).toLocaleString() },
          { label: "总收入", value: `¥${(totalRevenue / 10000).toFixed(1)}万` },
          { label: "平台数", value: platforms.length },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 rounded-lg p-1 mb-6 w-fit">
        {(["products", "platforms", "analytics"] as const).map((t) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm ${activeTab === t ? "bg-sky-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>
            {t === "products" ? "📦 数字产品" : t === "platforms" ? "📱 变现平台" : "📊 收入分析"}
          </button>
        ))}
      </div>

      {activeTab === "products" && (
        <div className="grid grid-cols-2 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-xs bg-sky-900 text-sky-300 px-2 py-0.5 rounded">{p.type}</span>
                  <h3 className="font-semibold mt-2">{p.name}</h3>
                </div>
                <span className="text-lg font-bold text-sky-400">¥{p.price}</span>
              </div>
              <p className="text-sm text-slate-400 mb-3">{p.desc}</p>
              <div className="flex justify-between text-xs text-slate-500">
                <span>已售 {p.sales}</span>
                <span>收入 ¥{(p.price * p.sales).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "platforms" && (
        <div className="grid grid-cols-3 gap-4">
          {platforms.map((p) => (
            <div key={p.name} className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-center">
              <div className="text-3xl mb-2">{p.icon}</div>
              <h3 className="font-semibold">{p.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{p.desc}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="font-semibold mb-4">收入构成</h3>
          <div className="space-y-3">
            {products
              .sort((a, b) => b.price * b.sales - a.price * a.sales)
              .map((p) => {
                const share = ((p.price * p.sales) / totalRevenue) * 100;
                return (
                  <div key={p.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{p.name}</span>
                      <span className="text-slate-400">¥{(p.price * p.sales).toLocaleString()} ({share.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${share}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
