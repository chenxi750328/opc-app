"use client";

const products = [
  { name: "智能家居 LED 灯", platform: "Amazon", price: 29.99, sales: 456, revenue: 13675, trend: "+23%" },
  { name: "手机支架", platform: "Shopify", price: 15.99, sales: 1234, revenue: 19730, trend: "+45%" },
  { name: "瑜伽垫", platform: "Amazon", price: 39.99, sales: 321, revenue: 12836, trend: "+18%" },
  { name: "蓝牙耳机壳", platform: "Temu", price: 5.99, sales: 4500, revenue: 26955, trend: "+156%" },
];

const tools = [
  { name: "选品分析", desc: "AI 驱动的热销品趋势分析", status: "active" },
  { name: "Listing 优化", desc: "AI 自动生成多语言商品描述", status: "active" },
  { name: "竞品监控", desc: "追踪竞品价格、评价变化", status: "active" },
  { name: "利润计算器", desc: "含物流、平台费、汇率的综合利润预估", status: "active" },
];

export default function EcommercePage() {
  const totalRevenue = products.reduce((s, p) => s + p.revenue, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">🌏 跨境电商</h1>
      <p className="text-slate-400 mb-6">一人公司全球卖货 — 选品·运营·利润分析</p>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "产品数", value: products.length },
          { label: "总销量", value: products.reduce((s, p) => s + p.sales, 0).toLocaleString() },
          { label: "总收入", value: `$${(totalRevenue / 1000).toFixed(1)}K` },
          { label: "平台数", value: [...new Set(products.map((p) => p.platform))].length },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="font-semibold mb-3">📦 产品列表</h2>
      <div className="space-y-3 mb-8">
        {products.map((p) => (
          <div key={p.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-xl">📦</div>
            <div className="flex-1">
              <h3 className="font-medium">{p.name}</h3>
              <div className="flex gap-2 mt-1 text-xs text-slate-500">
                <span className="bg-slate-800 px-2 py-0.5 rounded">{p.platform}</span>
                <span>已售 {p.sales.toLocaleString()}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">${p.price}</div>
              <div className="text-xs text-slate-400">收入 ${p.revenue.toLocaleString()}</div>
            </div>
            <span className="text-green-400 text-sm">{p.trend}</span>
          </div>
        ))}
      </div>

      <h2 className="font-semibold mb-3">🛠 运营工具</h2>
      <div className="grid grid-cols-4 gap-4">
        {tools.map((t) => (
          <div key={t.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl mb-2">🛠</div>
            <h3 className="font-medium text-sm">{t.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
            <span className="inline-block mt-2 text-xs bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded">可用</span>
          </div>
        ))}
      </div>
    </div>
  );
}
