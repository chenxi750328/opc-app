"use client";

import { useEffect, useState, useCallback } from "react";

interface EcomProduct {
  id: string;
  name: string;
  platform: string;
  price: number; // 美分
  cost: number; // 美分
  sales: number;
  status: string; // 在售 | 停售
  createdAt: string;
}

const PLATFORMS = ["Amazon", "Shopify", "Temu", "AliExpress", "eBay"];

const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function EcommercePage() {
  const [items, setItems] = useState<EcomProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 新建表单
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [price, setPrice] = useState("29.99");
  const [cost, setCost] = useState("5.50");
  const [sales, setSales] = useState("0");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/ecommerce", { cache: "no-store" });
    if (!res.ok) {
      if (res.status === 401) setError("请先登录");
      else setError("加载失败，请重试");
      setLoading(false);
      return;
    }
    setItems(await res.json());
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    const res = await fetch("/api/ecommerce", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        platform,
        price: Math.round(Number(price) * 100),
        cost: Math.round(Number(cost) * 100),
        sales: Math.max(0, Math.round(Number(sales) || 0)),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setFormError(j.error || "创建失败");
      return;
    }
    setName(""); setPrice("29.99"); setCost("5.50"); setSales("0"); setPlatform(PLATFORMS[0]);
    setShowForm(false);
    await load();
  }

  async function toggleStatus(p: EcomProduct) {
    const next = p.status === "在售" ? "停售" : "在售";
    await fetch(`/api/ecommerce/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    await load();
  }

  async function removeItem(id: string) {
    if (!confirm("确认删除该产品？此操作不可恢复。")) return;
    await fetch(`/api/ecommerce/${id}`, { method: "DELETE" });
    await load();
  }

  const active = items.filter((p) => p.status === "在售");
  const totalRevenue = active.reduce((s, p) => s + p.price * p.sales, 0);
  const totalProfit = active.reduce((s, p) => s + (p.price - p.cost) * p.sales, 0);
  const totalSales = active.reduce((s, p) => s + p.sales, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">🌏 跨境电商</h1>
          <p className="text-slate-400 text-sm">一人公司全球卖货 — 选品·运营·利润分析</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
          {showForm ? "收起" : "+ 新建产品"}
        </button>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}

      {/* 新建表单 */}
      {showForm && (
        <form onSubmit={createItem} className="mb-6 bg-slate-900 border border-sky-800 rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1">产品名称</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：蓝牙耳机壳"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">平台</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500">
                {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">售价（美元）</label>
              <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0.01" step="0.01"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">单件成本（美元）</label>
              <input value={cost} onChange={(e) => setCost(e.target.value)} type="number" min="0" step="0.01"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">已售数量</label>
              <input value={sales} onChange={(e) => setSales(e.target.value)} type="number" min="0" step="1"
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

      {/* Stats（真实数据，只统计在售）*/}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "产品数", value: items.length },
          { label: "总销量（在售）", value: totalSales.toLocaleString() },
          { label: "总收入（在售）", value: usd(totalRevenue) },
          { label: "总利润（在售）", value: usd(totalProfit) },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 产品列表 */}
      <h2 className="font-semibold mb-3">📦 产品列表</h2>
      {loading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500 mb-8">加载中...</div>
      ) : items.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500 mb-8">
          还没有跨境产品。点右上角「+ 新建产品」添加第一个（填售价和成本，利润会自动算出来）。
        </div>
      ) : (
        <div className="space-y-3 mb-8">
          {items.map((p) => {
            const live = p.status === "在售";
            const revenue = p.price * p.sales;
            const profit = (p.price - p.cost) * p.sales;
            return (
              <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-xl">📦</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{p.name}</h3>
                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded">{p.platform}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${live ? "bg-emerald-900 text-emerald-300" : "bg-slate-800 text-slate-500"}`}>{p.status}</span>
                  </div>
                  <div className="flex gap-3 mt-1 text-xs text-slate-500">
                    <span>售价 {usd(p.price)}</span>
                    <span>成本 {usd(p.cost)}</span>
                    <span>已售 {p.sales.toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="font-semibold">{usd(revenue)}</div>
                  <div className={profit >= 0 ? "text-emerald-400 text-xs" : "text-red-400 text-xs"}>
                    利润 {usd(profit)}
                  </div>
                </div>
                <div className="flex flex-col gap-1 text-xs">
                  <button onClick={() => toggleStatus(p)}
                    className={live ? "text-amber-400 hover:text-amber-300" : "text-emerald-400 hover:text-emerald-300"}>
                    {live ? "停售" : "上架"}
                  </button>
                  <button onClick={() => removeItem(p.id)} className="text-red-500 hover:text-red-400">删除</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 运营工具（诚实标注真实状态）*/}
      <h2 className="font-semibold mb-3">🛠 运营工具</h2>
      <div className="grid grid-cols-4 gap-4">
        {[
          { name: "利润计算器", desc: "按售价−成本×销量自动算利润", status: "已内置", real: true },
          { name: "选品分析", desc: "AI 驱动的热销品趋势分析", status: "规划中", real: false },
          { name: "Listing 优化", desc: "AI 自动生成多语言商品描述", status: "规划中", real: false },
          { name: "竞品监控", desc: "追踪竞品价格、评价变化", status: "规划中", real: false },
        ].map((t) => (
          <div key={t.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl mb-2">🛠</div>
            <h3 className="font-medium text-sm">{t.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
            <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded ${
              t.real ? "bg-emerald-900 text-emerald-300" : "bg-slate-800 text-slate-400"
            }`}>{t.status}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-600 mt-3">
        说明：利润计算器已内置在产品列表（每行按「售价 − 成本」× 销量实时计算）；其余三项工具为规划中功能，尚未接入。
      </p>
    </div>
  );
}
