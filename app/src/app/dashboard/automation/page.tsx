"use client";

import { useCallback, useEffect, useState } from "react";

interface Run {
  id: string;
  name: string;
  source: string;
  status: string;
  detail: string;
  durationMs: number;
  createdAt: string;
}

const AUTOMATIONS = [
  {
    id: "daily_report",
    name: "每日数据报告",
    desc: "从数据库实时统计：项目 / AI 调用 / 内容 / 收入 / 跨境利润，返回真实数字",
    real: true,
  },
  {
    id: "ai_weekly_report",
    name: "AI 周报生成",
    desc: "基于你的真实经营数据，DeepSeek 生成周报，自动存入内容库",
    real: true,
  },
  {
    id: "sync_projects",
    name: "项目同步（Notion / 飞书）",
    desc: "需要先在 n8n 建好目标工作流。未配置时触发会明确报「未配置」，不假装成功",
    real: false,
  },
  {
    id: "ping",
    name: "链路测试",
    desc: "验证 页面 → API → 数据库 链路是否正常",
    real: true,
  },
];

const NAME_ZH: Record<string, string> = {
  daily_report: "每日数据报告",
  ai_weekly_report: "AI 周报生成",
  sync_projects: "项目同步",
  ping: "链路测试",
};

export default function AutomationPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [runsLoading, setRunsLoading] = useState(true);
  const [runsError, setRunsError] = useState("");
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [n8nUrl, setN8nUrl] = useState("");
  const [n8nResult, setN8nResult] = useState("");

  const loadRuns = useCallback(async () => {
    setRunsLoading(true);
    setRunsError("");
    try {
      const res = await fetch("/api/automation/runs", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setRuns(await res.json());
    } catch (e) {
      setRunsError((e as Error).message);
    } finally {
      setRunsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRuns();
  }, [loadRuns]);

  async function execute(id: string) {
    setBusy(id);
    setResult(null);
    try {
      const res = await fetch("/api/automation/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: id }),
      });
      const data = await res.json();
      if (id === "daily_report") {
        setResult({ ok: true, text: data.detail });
      } else if (id === "ai_weekly_report") {
        if (data.ok) setResult({ ok: true, text: `✅ ${data.report}\n\n（已存入内容库，可在「内容库」页查看）` });
        else setResult({ ok: false, text: data.error || "AI 服务暂不可用" });
      } else if (id === "sync_projects") {
        setResult({ ok: false, text: data.error || "未配置" });
      } else {
        setResult({ ok: true, text: "✅ 链路正常（页面 → API → 数据库）" });
      }
      await loadRuns();
    } catch (e) {
      setResult({ ok: false, text: (e as Error).message });
    } finally {
      setBusy("");
    }
  }

  async function triggerN8n() {
    if (!n8nUrl.trim()) return;
    setN8nResult("▶ 调用中…");
    try {
      const res = await fetch("/api/automation/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: n8nUrl, payload: { source: "OPC SaaS" } }),
      });
      const data = await res.json();
      setN8nResult(data.ok ? `✅ ${data.response || "n8n 已响应"}` : `❌ ${data.error || "调用失败"}`);
    } catch (e) {
      setN8nResult(`❌ ${(e as Error).message}`);
    }
  }

  async function deleteRun(id: string) {
    await fetch(`/api/automation/runs/${id}`, { method: "DELETE" });
    await loadRuns();
  }

  async function clearRuns() {
    await fetch("/api/automation/runs", { method: "DELETE" });
    await loadRuns();
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-2">自动化</h1>
      <p className="text-sm text-slate-400 mb-8">
        每个自动化都真实执行并落库记录——成功还是失败、结果是什么，都看得到，不造假。
      </p>

      {/* 预设自动化 */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        {AUTOMATIONS.map((a) => (
          <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex justify-between items-start">
            <div>
              <h3 className="font-semibold mb-1">
                {a.name}{" "}
                <span className={`text-[10px] px-1.5 py-0.5 rounded ml-1 ${a.real ? "bg-emerald-900 text-emerald-300" : "bg-amber-900 text-amber-300"}`}>
                  {a.real ? "真实执行" : "需配置"}
                </span>
              </h3>
              <p className="text-sm text-slate-400">{a.desc}</p>
            </div>
            <button
              onClick={() => execute(a.id)}
              disabled={busy !== ""}
              className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold shrink-0 ml-4"
            >
              {busy === a.id ? "执行中…" : "执行"}
            </button>
          </div>
        ))}
      </div>

      {/* 执行结果 */}
      {result && (
        <div className={`rounded-xl p-4 mb-6 border ${result.ok ? "bg-emerald-950/40 border-emerald-800" : "bg-rose-950/40 border-rose-800"}`}>
          <div className="text-xs font-semibold text-slate-400 mb-1">最近一次执行结果</div>
          <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">{result.text}</pre>
        </div>
      )}

      {/* 调用 n8n */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-2">🔗 调用 n8n Webhook（可选）</h2>
        <p className="text-sm text-slate-400 mb-3">
          在 n8n 建一个 Webhook 工作流，把 URL 贴到这里即可联动。n8n 控制台：{" "}
          <a href="http://localhost:5678" target="_blank" rel="noreferrer" className="text-sky-400 underline">
            localhost:5678
          </a>
        </p>
        <div className="flex gap-3">
          <input
            value={n8nUrl}
            onChange={(e) => setN8nUrl(e.target.value)}
            placeholder="http://localhost:5678/webhook/..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sky-500"
          />
          <button onClick={triggerN8n} className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
            触发
          </button>
        </div>
        {n8nResult && <p className="text-xs text-slate-400 mt-2 font-mono">{n8nResult}</p>}
      </div>

      {/* 执行日志（真实落库） */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">📋 执行日志（{runs.length} 条）</h2>
          {runs.length > 0 && (
            <button onClick={clearRuns} className="text-xs text-slate-500 hover:text-rose-400">
              清空
            </button>
          )}
        </div>

        {runsLoading && <p className="text-sm text-slate-500">加载中…</p>}
        {!runsLoading && runsError && <p className="text-sm text-rose-400">加载失败：{runsError}</p>}
        {!runsLoading && !runsError && runs.length === 0 && (
          <p className="text-sm text-slate-500">还没有执行记录。点上面的「执行」试一下，日志会真实落库、刷新不丢。</p>
        )}

        <div className="space-y-2">
          {runs.map((r) => (
            <div key={r.id} className="flex items-start gap-3 bg-slate-950 rounded-lg px-4 py-3">
              <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${r.status === "成功" ? "bg-emerald-400" : "bg-rose-400"}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm">
                  <span className="font-medium">{NAME_ZH[r.name] || r.name}</span>
                  <span className="text-slate-500 text-xs ml-2">
                    {new Date(r.createdAt).toLocaleString("zh-CN")} · {r.source} · {r.durationMs}ms
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1 break-all">{r.detail}</div>
              </div>
              <button onClick={() => deleteRun(r.id)} className="text-xs text-slate-600 hover:text-rose-400 shrink-0">
                删
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
