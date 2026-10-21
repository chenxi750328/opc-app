"use client";

import { useState } from "react";

const automations = [
  {
    id: "daily_report",
    name: "每日数据报告",
    desc: "定时统计项目数、API 调用量，通过 n8n 发送到 Webhook",
    trigger: "n8n 定时触发 → 调用 SaaS Webhook",
  },
  {
    id: "sync_projects",
    name: "项目同步",
    desc: "将 SaaS 项目数据同步到外部系统（Notion、飞书等）",
    trigger: "手动触发 → n8n 拉取 → 写入目标",
  },
  {
    id: "ai_summary",
    name: "AI 周报生成",
    desc: "每周汇总项目数据 → DeepSeek 生成报告 → 存到项目列表",
    trigger: "n8n 定时 → 调 DeepSeek → POST Webhook",
  },
];

export default function AutomationPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [n8nUrl, setN8nUrl] = useState("");

  async function triggerDemo(event: string) {
    const payload = { event, timestamp: new Date().toISOString() };
    setLogs((prev) => [`▶ 触发 ${event}...`, ...prev]);

    try {
      // First try direct SaaS webhook
      const res = await fetch("/api/webhook/n8n", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setLogs((prev) => [`✅ ${event}: ${JSON.stringify(data)}`, ...prev]);
    } catch (e) {
      setLogs((prev) => [`❌ ${event}: ${(e as Error).message}`, ...prev]);
    }
  }

  async function triggerN8n() {
    if (!n8nUrl.trim()) return;
    setLogs((prev) => [`▶ 调用 n8n: ${n8nUrl}`, ...prev]);
    try {
      const res = await fetch("/api/automation/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: n8nUrl, payload: { source: "OPC SaaS" } }),
      });
      const data = await res.json();
      setLogs((prev) => [`✅ n8n 响应: ${JSON.stringify(data)}`, ...prev]);
    } catch (e) {
      setLogs((prev) => [`❌ ${(e as Error).message}`, ...prev]);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-2">自动化</h1>
      <p className="text-sm text-slate-400 mb-8">
        基于 n8n 的工作流自动化。n8n 控制台：{" "}
        <a href="http://localhost:5678" target="_blank" className="text-sky-400 underline">
          localhost:5678
        </a>
      </p>

      {/* SaaS Webhook 端点 */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-2">📡 SaaS Webhook 端点</h2>
        <p className="text-sm text-slate-400 mb-3">
          n8n 工作流向这个地址 POST 数据，SaaS 自动处理。
        </p>
        <code className="block bg-slate-950 rounded-lg px-4 py-2 text-sm text-sky-300 font-mono break-all">
          POST http://localhost:3100/api/webhook/n8n
        </code>
      </div>

      {/* 预设自动化 */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        {automations.map((a) => (
          <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex justify-between items-start">
            <div>
              <h3 className="font-semibold mb-1">{a.name}</h3>
              <p className="text-sm text-slate-400 mb-2">{a.desc}</p>
              <p className="text-xs text-slate-600">{a.trigger}</p>
            </div>
            <button
              onClick={() => triggerDemo(a.id)}
              className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold shrink-0 ml-4"
            >
              测试
            </button>
          </div>
        ))}
      </div>

      {/* 调用 n8n */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-3">🔗 调用 n8n Webhook</h2>
        <p className="text-sm text-slate-400 mb-3">
          在 n8n 创建一个 Webhook 触发器工作流，复制 URL 到这里。
        </p>
        <div className="flex gap-3">
          <input
            value={n8nUrl}
            onChange={(e) => setN8nUrl(e.target.value)}
            placeholder="http://localhost:5678/webhook/..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sky-500"
          />
          <button
            onClick={triggerN8n}
            className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold"
          >
            触发
          </button>
        </div>
      </div>

      {/* 日志 */}
      {logs.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-400 mb-2">执行日志</h3>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {logs.map((l, i) => (
              <div key={i} className="text-xs font-mono text-slate-400">{l}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
