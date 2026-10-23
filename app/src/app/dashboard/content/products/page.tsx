"use client";

import { useEffect, useState, useCallback } from "react";

interface Product {
  id: string;
  name: string;
  type: string;
  price: number;
  desc: string;
  status: string; // 已上架 | 已下架
  sales: number;
  createdAt: string;
}

const TYPES = ["电子书", "模板", "课程", "工具", "专栏"];
const TYPE_ICON: Record<string, string> = {
  电子书: "📕",
  模板: "📋",
  课程: "🎓",
  工具: "🔧",
  专栏: "📰",
};

const PLATFORMS = [
  { name: "知识星球", icon: "🌟", desc: "社群订阅 · 按月收费" },
  { name: "小报童", icon: "📰", desc: "Newsletter · 专栏付费" },
  { name: "Gumroad", icon: "🛒", desc: "全球数字产品分发" },
  { name: "小红书", icon: "📕", desc: "笔记带货 · 品牌种草" },
  { name: "抖音", icon: "🎵", desc: "短视频带货 · 直播" },
  { name: "公众号", icon: "💬", desc: "深度内容 · 赞赏收入" },
];

export default function ContentDashboard() {
  const [activeTab, setActiveTab] = useState<"products" | "platforms" | "analytics">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 新建表单
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [price, setPrice] = useState("99");
  const [sales, setSales] = useState("0");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/products", { cache: "no-store" });
    if (!res.ok) {
      if (res.status === 401) setError("请先登录");
      else setError("加载失败，请重试");
      setLoading(false);
      return;
    }
    setProducts(await res.json());
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, type, price: Number(price), sales: Number(sales) || 0, desc }),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setFormError(j.error || "创建失败");
      return;
    }
    setName(""); setDesc(""); setPrice("99"); setSales("0"); setType(TYPES[0]);
    setShowForm(false);
    await load();
  }

  async function toggleStatus(p: Product) {
    const next = p.status === "已上架" ? "已下架" : "已上架";
    await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    await load();
  }

  async function removeProduct(id: string) {
    if (!confirm("确认删除该产品？此操作不可恢复。")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await load();
  }

  const live = products.filter((p) => p.status === "已上架");
  const totalRevenue = live.reduce((s, p) => s + p.price * p.sales, 0);
  const totalSales = live.reduce((s, p) => s + p.sales, 0);
  const maxRev = Math.max(1, ...products.map((p) => p.price * p.sales));

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">💰 内容变现</h1>
          <p className="text-slate-400 text-sm mt-1">数字产品 · 知识付费 · 多平台分发</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
          {showForm ? "收起" : "+ 新建产品"}
        </button>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}

      {/* 新建表单 */}
      {showForm && (
        <form onSubmit={createProduct} className="mb-6 bg-slate-900 border border-sky-800 rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">产品名称</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：AI 写作 Prompt 模板库"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">类型</label>
              <select value={type} onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500">
                {TYPES.map((t) => <option key={t} value={t}>{TYPE_ICON[t]} {t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">价格（元）</label>
              <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" step="1"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">已售数量</label>
              <input value={sales} onChange={(e) => setSales(e.target.value)} type="number" min="0" step="1"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">简介</label>
              <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="一句话卖点"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
          </div>
          {formError && <p className="text-xs text-red-400">{formError}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={saving || !name.trim()}
              className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold">
              {saving ? "创建中..." : "创建产品"}
            </button>
          </div>
        </form>
      )}

      {/* Stats（真实数据）*/}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "产品数", value: products.length },
          { label: "已上架", value: live.length },
          { label: "总销量", value: totalSales.toLocaleString() },
          { label: "总收入", value: `¥${(totalRevenue / 10000).toFixed(1)}万` },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 rounded-lg p-1 mb-6 w-fit">
        {([["products", "📦 数字产品"], ["platforms", "📱 变现平台"], ["analytics", "📊 收入分析"]] as const).map(([t, label]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm ${activeTab === t ? "bg-sky-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === "products" && (
        loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">加载中...</div>
        ) : products.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">
            还没有数字产品。点右上角「+ 新建产品」创建第一个。
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((p) => {
              const liveFlag = p.status === "已上架";
              return (
                <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-sky-900 text-sky-300 px-2 py-0.5 rounded">{TYPE_ICON[p.type] || "📦"} {p.type}</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${liveFlag ? "bg-emerald-900 text-emerald-300" : "bg-slate-800 text-slate-500"}`}>{p.status}</span>
                      </div>
                      <h3 className="font-semibold mt-2">{p.name}</h3>
                    </div>
                    <span className="text-lg font-bold text-sky-400">¥{p.price}</span>
                  </div>
                  <p className="text-sm text-slate-400 mb-3">{p.desc}</p>
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>已售 {p.sales.toLocaleString()}</span>
                    <div className="flex gap-3">
                      <button onClick={() => toggleStatus(p)}
                        className={liveFlag ? "text-amber-400 hover:text-amber-300" : "text-emerald-400 hover:text-emerald-300"}>
                        {liveFlag ? "下架" : "上架"}
                      </button>
                      <button onClick={() => removeProduct(p.id)} className="text-red-500 hover:text-red-400">删除</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {activeTab === "platforms" && (
        <div className="grid grid-cols-3 gap-4">
          {PLATFORMS.map((p) => (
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
          {live.length === 0 ? (
            <p className="text-sm text-slate-500">暂无已上架产品，先创建并上架产品后这里会显示收入构成。</p>
          ) : (
            <div className="space-y-3">
              {live
                .slice()
                .sort((a, b) => b.price * b.sales - a.price * a.sales)
                .map((p) => {
                  const rev = p.price * p.sales;
                  const share = ((rev) / Math.max(1, totalRevenue)) * 100;
                  const barW = (rev / maxRev) * 100;
                  return (
                    <div key={p.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{p.name}</span>
                        <span className="text-slate-400">¥{rev.toLocaleString()} ({share.toFixed(0)}%)</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-sky-500 rounded-full" style={{ width: `${barW}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
