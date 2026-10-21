"use client";

import { useCallback, useEffect, useState } from "react";

interface Post {
  id: string;
  title: string;
  body: string;
  type: string;
  tone: string;
  platform: string;
  status: string;
  createdAt: string;
}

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
};

const statPlatforms = ["公众号", "知乎", "小红书", "Twitter"];

export default function ContentLibraryPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/content");
    if (res.status === 401) {
      setError("请先登录");
      setPosts([]);
      setLoading(false);
      return;
    }
    if (!res.ok) {
      setError("内容库加载失败");
      setLoading(false);
      return;
    }
    setPosts(await res.json());
    setError("");
    setLoading(false);
  }, []);

  // load awaits network I/O before any setState — the rule's sync-body
  // heuristic doesn't see through the async boundary.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function setStatus(id: string, status: string) {
    const res = await fetch(`/api/content/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/content/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (openId === id) setOpenId(null);
      await load();
    }
  }

  const filtered = filter === "all" ? posts : posts.filter((p) => p.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">内容库</h1>
          <p className="text-slate-400 text-sm mt-1">写作工坊保存的草稿和已发布内容</p>
        </div>
        <a href="/dashboard/content" className="bg-sky-500 hover:bg-sky-400 px-4 py-2 rounded-lg text-sm font-semibold">
          新建内容
        </a>
      </div>

      <div className="flex gap-2 mb-6">
        {["all", "草稿", "已发布"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded text-xs ${filter === f ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-400"}`}>
            {f === "all" ? "全部" : f}
          </button>
        ))}
      </div>

      {loading && <div className="text-center text-slate-500 py-16">加载中...</div>}
      {!loading && error && <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">{error}</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500">
          还没有内容。去写作工坊生成一篇，再存入这里。
        </div>
      )}

      <div className="space-y-3">
        {!loading && filtered.map((p) => (
          <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm truncate">{p.title}</h3>
                <div className="flex gap-2 mt-1 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded ${platformColors[p.platform] || "bg-slate-700"}`}>
                    {p.platform}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${statusColors[p.status] || "bg-slate-700"}`}>
                    {p.status}
                  </span>
                  <span className="text-xs text-slate-500">{p.type} · {p.tone}</span>
                  <span className="text-xs text-slate-600">{p.createdAt.slice(0, 10)}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setOpenId(openId === p.id ? null : p.id)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">
                  {openId === p.id ? "收起" : "查看"}
                </button>
                {p.status === "草稿" ? (
                  <button onClick={() => setStatus(p.id, "已发布")}
                    className="text-xs bg-sky-600 hover:bg-sky-500 px-3 py-1 rounded text-white">发布</button>
                ) : (
                  <button onClick={() => setStatus(p.id, "草稿")}
                    className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">撤回</button>
                )}
                <button onClick={() => remove(p.id)}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1">删除</button>
              </div>
            </div>
            {openId === p.id && (
              <pre className="mt-4 text-sm text-slate-300 whitespace-pre-wrap font-sans leading-relaxed border-t border-slate-800 pt-4">
                {p.body}
              </pre>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-4 gap-4">
        {statPlatforms.map((label) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xl font-bold">
              {posts.filter((p) => p.platform === label && p.status === "已发布").length}
            </div>
            <div className="text-xs text-slate-500 mt-1">{label} 已发布</div>
          </div>
        ))}
      </div>
    </div>
  );
}
