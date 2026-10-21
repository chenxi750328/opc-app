"use client";

import { useState } from "react";

const tones = ["专业正式", "轻松幽默", "小红书风格", "公众号深度", "Twitter 短推", "知乎回答"];
const types = ["博客文章", "社交媒体帖", "产品文案", "邮件营销", "视频脚本", "播客大纲"];
const platforms = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];

export default function ContentWritePage() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("专业正式");
  const [type, setType] = useState("博客文章");
  const [platform, setPlatform] = useState("公众号");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setResult("");
    setSaved(false);
    setSaveError("");
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `请以「${tone}」的风格写一篇「${type}」，主题：${topic}。要求：结构清晰、有吸引力、适合目标平台。`,
        }),
      });
      const data = await res.json();
      setResult(data.answer || "生成失败");
    } catch {
      setResult("请求失败");
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!result.trim() || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: topic.trim(), body: result, type, tone, platform }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "保存失败");
        return;
      }
      setSaved(true);
    } catch {
      setSaveError("保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">✍️ AI 内容创作</h1>
      <div className="flex gap-3 mb-4">
        <a href="/dashboard/content" className="text-sm text-sky-400 hover:text-sky-300">写作</a>
        <a href="/dashboard/content/library" className="text-sm text-slate-400 hover:text-slate-300">内容库</a>
        <a href="/dashboard/content/products" className="text-sm text-slate-400 hover:text-slate-300">变现</a>
      </div>
      <p className="text-slate-400 mb-8">一个人就是一个内容团队。选主题、风格、类型，AI 帮你写。</p>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm text-slate-400 mb-1">内容类型</label>
          <select value={type} onChange={(e) => setType(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm">
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">写作风格</label>
          <select value={tone} onChange={(e) => setTone(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm">
            {tones.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">发布平台</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm">
            {platforms.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button onClick={generate} disabled={loading || !topic.trim()}
            className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold">
            {loading ? "AI 创作中..." : "✨ 生成内容"}
          </button>
        </div>
      </div>

      <textarea value={topic} onChange={(e) => setTopic(e.target.value)}
        placeholder="输入主题，例如：一人公司如何通过 AI 实现 7×24 自动化运营"
        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm h-24 mb-6 resize-none focus:outline-none focus:border-sky-500"
      />

      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-3 gap-3">
            <span className="text-sm text-slate-400 truncate">
              {type} · {tone} · {platform} — {topic.slice(0, 24)}
            </span>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">
                复制
              </button>
              <button onClick={save} disabled={saving || saved}
                className="text-xs bg-sky-600 hover:bg-sky-500 disabled:opacity-50 px-3 py-1 rounded text-white">
                {saved ? "已存入内容库" : saving ? "保存中..." : "存入内容库"}
              </button>
            </div>
          </div>
          {saveError && <p className="text-xs text-red-400 mb-3">{saveError}</p>}
          {saved && (
            <p className="text-xs text-emerald-400 mb-3">
              已存为草稿。<a href="/dashboard/content/library" className="underline">打开内容库</a>
            </p>
          )}
          <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
