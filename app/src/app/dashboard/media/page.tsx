"use client";

import { useEffect, useState, useCallback } from "react";

interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  followers: number;
  posts: number;
  status: string;
}

interface ScheduleItem {
  id: string;
  title: string;
  platform: string;
  time: string;
  status: string;
}

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];
const ICONS: Record<string, string> = {
  "公众号": "💬", "知乎": "🔷", "小红书": "📕", "Twitter": "🐦", "抖音": "🎵", "B站": "📺",
};

export default function MediaPage() {
  const [activeTab, setActiveTab] = useState<"accounts" | "schedule" | "analytics">("accounts");
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 新建账号表单
  const [showAcctForm, setShowAcctForm] = useState(false);
  const [aPlatform, setAPlatform] = useState(PLATFORMS[0]);
  const [aHandle, setAHandle] = useState("");
  const [aFollowers, setAFollowers] = useState("1000");
  const [aPosts, setAPosts] = useState("10");
  const [acctSaving, setAcctSaving] = useState(false);
  const [acctErr, setAcctErr] = useState("");

  // 新建排期表单
  const [showSchedForm, setShowSchedForm] = useState(false);
  const [sTitle, setSTitle] = useState("");
  const [sPlatform, setSPlatform] = useState(PLATFORMS[0]);
  const [sTime, setSTime] = useState("周一 10:00");
  const [schedSaving, setSchedSaving] = useState(false);
  const [schedErr, setSchedErr] = useState("");

  const loadAccounts = useCallback(async () => {
    const res = await fetch("/api/media/accounts", { cache: "no-store" });
    if (!res.ok) {
      if (res.status !== 401) setError("加载账号失败");
      return [];
    }
    return res.json();
  }, []);

  const loadSchedule = useCallback(async () => {
    const res = await fetch("/api/media/schedule", { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  }, []);

  useEffect(() => {
    (async () => {
      const [a, s] = await Promise.all([loadAccounts(), loadSchedule()]);
      setAccounts(a); setSchedule(s);
      setLoading(false);
    })();
  }, [loadAccounts, loadSchedule]);

  // ── 账号操作 ──
  async function createAccount(e: React.FormEvent) {
    e.preventDefault(); setAcctErr(""); setAcctSaving(true);
    const res = await fetch("/api/media/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: aPlatform, handle: aHandle, followers: Number(aFollowers), posts: Number(aPosts) }),
    });
    setAcctSaving(false);
    if (!res.ok) { const j = await res.json().catch(() => ({})); setAcctErr(j.error || "创建失败"); return; }
    setAHandle(""); setAFollowers("1000"); setAPosts("10"); setShowAcctForm(false);
    setAccounts(await loadAccounts());
  }

  async function toggleAccountStatus(a: SocialAccount) {
    const next = a.status === "活跃" ? "暂停" : "活跃";
    await fetch(`/api/media/accounts/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setAccounts(await loadAccounts());
  }

  async function deleteAccount(id: string) {
    if (!confirm("确认删除该账号？")) return;
    await fetch(`/api/media/accounts/${id}`, { method: "DELETE" });
    setAccounts(await loadAccounts());
  }

  // ── 排期操作 ──
  async function createSchedule(e: React.FormEvent) {
    e.preventDefault(); setSchedErr(""); setSchedSaving(true);
    const res = await fetch("/api/media/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: sTitle, platform: sPlatform, time: sTime }),
    });
    setSchedSaving(false);
    if (!res.ok) { const j = await res.json().catch(() => ({})); setSchedErr(j.error || "创建失败"); return; }
    setSTitle(""); setSPlatform(PLATFORMS[0]); setShowSchedForm(false);
    setSchedule(await loadSchedule());
  }

  async function cycleScheduleStatus(s: ScheduleItem) {
    const order = ["草稿", "待发布", "已发布"];
    const next = order[(order.indexOf(s.status) + 1) % order.length];
    await fetch(`/api/media/schedule/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSchedule(await loadSchedule());
  }

  async function deleteSchedule(id: string) {
    if (!confirm("确认删除该排期？")) return;
    await fetch(`/api/media/schedule/${id}`, { method: "DELETE" });
    setSchedule(await loadSchedule());
  }

  // ── 真实统计（仅活跃账号）──
  const active = accounts.filter((a) => a.status === "活跃");
  const totalFollowers = active.reduce((s, a) => s + a.followers, 0);
  const totalPosts = active.reduce((s, a) => s + a.posts, 0);
  const platformCount = new Set(active.map((a) => a.platform)).size;
  const publishedCount = schedule.filter((s) => s.status === "已发布").length;
  const pendingCount = schedule.filter((s) => s.status === "待发布").length;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">📱 自媒体运营</h1>
          <p className="text-slate-400 text-sm">一人管理多平台账号矩阵 — 内容排期 · 数据分析</p>
        </div>
        <div className="flex gap-2">
          {activeTab === "accounts" && (
            <button onClick={() => setShowAcctForm((v) => !v)}
              className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
              {showAcctForm ? "收起" : "+ 添加账号"}
            </button>
          )}
          {activeTab === "schedule" && (
            <button onClick={() => setShowSchedForm((v) => !v)}
              className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
              {showSchedForm ? "收起" : "+ 新建排期"}
            </button>
          )}
        </div>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 rounded-lg p-1 mb-6 w-fit">
        {([
          ["accounts", "📊 账号矩阵"],
          ["schedule", "📅 内容排期"],
          ["analytics", "📈 数据分析"],
        ] as const).map(([t, label]) => (
          <button key={t} onClick={() => { setActiveTab(t); setShowAcctForm(false); setShowSchedForm(false); }}
            className={`px-4 py-2 rounded-md text-sm ${activeTab === t ? "bg-sky-600 text-white" : "text-slate-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* 真实统计 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "活跃账号", value: active.length },
          { label: "覆盖平台", value: platformCount },
          { label: "总粉丝", value: totalFollowers.toLocaleString() },
          { label: "总内容", value: totalPosts.toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ═══ 账号矩阵 ═══ */}
      {activeTab === "accounts" && (
        <>
          {showAcctForm && (
            <form onSubmit={createAccount} className="mb-6 bg-slate-900 border border-sky-800 rounded-xl p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">平台</label>
                  <select value={aPlatform} onChange={(e) => setAPlatform(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500">
                    {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">账号名 / 主页</label>
                  <input value={aHandle} onChange={(e) => setAHandle(e.target.value)} placeholder="如：@一人公司"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">粉丝数</label>
                  <input value={aFollowers} onChange={(e) => setAFollowers(e.target.value)} type="number" min="0"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">内容数</label>
                  <input value={aPosts} onChange={(e) => setAPosts(e.target.value)} type="number" min="0"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
                </div>
              </div>
              {acctErr && <p className="text-xs text-red-400">{acctErr}</p>}
              <div className="flex justify-end">
                <button type="submit" disabled={acctSaving || !aHandle.trim()}
                  className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold">
                  {acctSaving ? "添加中..." : "添加账号"}
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">加载中...</div>
          ) : accounts.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">
              还没有账号。点右上角「+ 添加账号」登记你的第一个社媒平台。
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {accounts.map((a) => (
                <div key={a.id} className={`bg-slate-900 border rounded-xl p-5 ${a.status === "活跃" ? "border-slate-800" : "border-slate-800/50 opacity-60"}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{ICONS[a.platform] || "📱"}</span>
                      <h3 className="font-semibold">{a.platform}</h3>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded ${a.status === "活跃" ? "bg-emerald-900 text-emerald-300" : "bg-slate-800 text-slate-500"}`}>{a.status}</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-slate-400">账号</span><span>{a.handle}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">粉丝</span><span>{a.followers.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">内容数</span><span>{a.posts.toLocaleString()}</span></div>
                  </div>
                  <div className="flex gap-3 mt-3 pt-3 border-t border-slate-800 text-xs">
                    <button onClick={() => toggleAccountStatus(a)}
                      className={a.status === "活跃" ? "text-amber-400 hover:text-amber-300" : "text-emerald-400 hover:text-emerald-300"}>
                      {a.status === "活跃" ? "暂停" : "恢复"}
                    </button>
                    <button onClick={() => deleteAccount(a.id)} className="text-red-500 hover:text-red-400">删除</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-600 mt-3">粉丝数/内容数为手填数据（平台 API 尚未接入，无法自动同步实时粉丝）。</p>
        </>
      )}

      {/* ═══ 内容排期 ═══ */}
      {activeTab === "schedule" && (
        <>
          {showSchedForm && (
            <form onSubmit={createSchedule} className="mb-6 bg-slate-900 border border-sky-800 rounded-xl p-5 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3">
                  <label className="block text-xs text-slate-400 mb-1">标题</label>
                  <input value={sTitle} onChange={(e) => setSTitle(e.target.value)} placeholder="如：AI 工具推荐合集"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">平台</label>
                  <select value={sPlatform} onChange={(e) => setSPlatform(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500">
                    {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">计划时间</label>
                  <input value={sTime} onChange={(e) => setSTime(e.target.value)} placeholder="如：周一 10:00"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500" />
                </div>
              </div>
              {schedErr && <p className="text-xs text-red-400">{schedErr}</p>}
              <div className="flex justify-end">
                <button type="submit" disabled={schedSaving || !sTitle.trim()}
                  className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold">
                  {schedSaving ? "创建中..." : "新建排期"}
                </button>
              </div>
            </form>
          )}

          <div className="flex justify-between items-center mb-3 text-xs text-slate-500">
            <span>已发布 {publishedCount} · 待发布 {pendingCount} · 草稿 {schedule.filter((s) => s.status === "草稿").length}</span>
            <span>点击状态可切换（草稿→待发布→已发布）</span>
          </div>

          {loading ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">加载中...</div>
          ) : schedule.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">
              还没有排期。点右上角「+ 新建排期」规划你的下一篇内容。
            </div>
          ) : (
            <div className="space-y-3">
              {schedule.map((s) => (
                <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                  <span className="text-2xl">{ICONS[s.platform] || "📱"}</span>
                  <div className="flex-1">
                    <h3 className="font-medium">{s.title}</h3>
                    <div className="flex gap-2 mt-1 text-xs text-slate-500">
                      <span>{s.platform}</span><span>·</span><span>{s.time}</span>
                    </div>
                  </div>
                  <button onClick={() => cycleScheduleStatus(s)}
                    className={`text-xs px-3 py-1.5 rounded-lg border cursor-pointer ${
                      s.status === "已发布" ? "bg-emerald-900/40 border-emerald-700 text-emerald-300" :
                      s.status === "待发布" ? "bg-amber-900/40 border-amber-700 text-amber-300" :
                      "bg-slate-800 border-slate-700 text-slate-400"
                    }`}>
                    {s.status}
                  </button>
                  <button onClick={() => deleteSchedule(s.id)} className="text-xs text-red-500 hover:text-red-400">删除</button>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-600 mt-3">排期为计划提醒，不会自动发布到平台（平台 API 尚未接入）。</p>
        </>
      )}

      {/* ═══ 数据分析 ═══ */}
      {activeTab === "analytics" && (
        <>
          {active.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500">
              暂无活跃账号，无法生成分析。请先在「账号矩阵」添加账号。
            </div>
          ) : (
            <div className="space-y-4">
              {active.map((a) => {
                const engagement = a.followers > 0 ? (a.posts / a.followers) * 100 : 0;
                return (
                  <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">{ICONS[a.platform] || "📱"} {a.platform} <span className="text-slate-500 text-xs">({a.handle})</span></span>
                      <span className="text-sm text-slate-400">{a.followers.toLocaleString()} 粉丝 · {a.posts} 篇</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full"
                        style={{ width: `${Math.min(100, engagement * 10)}%` }} />
                    </div>
                    <div className="text-xs text-slate-500 mt-1">内容密度: {engagement.toFixed(2)}%（内容数 / 粉丝数）</div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-500">
              ⚠️ <span className="text-slate-400">诚实说明</span>：本模块的粉丝数和内容数均为手填数据，无法反映平台实时增长。
              「增长趋势」「互动率」「热门时段」等指标需接入各平台开放 API（公众号/知乎/小红书/Twitter/抖音/B站）后自动采集，目前尚未接入。
            </p>
          </div>
        </>
      )}
    </div>
  );
}
