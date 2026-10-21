"use client";

import { useState } from "react";

const docs = [
  { method: "POST", path: "/api/auth/login", desc: "注册/登录", body: '{"email":"...","password":"..."}' },
  { method: "GET", path: "/api/auth/session", desc: "获取当前用户", body: null },
  { method: "POST", path: "/api/projects", desc: "创建项目", body: '{"name":"项目名"}' },
  { method: "GET", path: "/api/projects", desc: "列出所有项目", body: null },
  { method: "DELETE", path: "/api/projects/{id}", desc: "删除项目", body: null },
  { method: "POST", path: "/api/keys", desc: "生成 API Key", body: null },
  { method: "GET", path: "/api/keys", desc: "列出所有 Key", body: null },
  { method: "DELETE", path: "/api/keys/{id}", desc: "删除 Key", body: null },
  { method: "POST", path: "/api/ai/chat", desc: "AI 对话", body: '{"message":"你的问题"}' },
  { method: "POST", path: "/api/upgrade", desc: "升级方案", body: '{"plan":"pro"}' },
  { method: "POST", path: "/api/webhook/n8n", desc: "n8n 回调", body: '{"event":"...","data":{}}' },
];

export default function DevToolsPage() {
  const [testResult, setTestResult] = useState("");

  async function testApi(method: string, path: string, body: string | null) {
    try {
      const opts: RequestInit = { method, headers: { "Content-Type": "application/json" } };
      if (body && method !== "GET") opts.body = body;
      const res = await fetch(path, opts);
      const data = await res.json();
      setTestResult(`${method} ${path}\nStatus: ${res.status}\n${JSON.stringify(data, null, 2)}`);
    } catch (e) {
      setTestResult(`Error: ${(e as Error).message}`);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">🔧 API 文档 & 开发者工具</h1>
      <p className="text-slate-400 mb-8">一人公司 API 即产品。所有端点供第三方调用。</p>

      {/* SDK example */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-8">
        <h2 className="font-semibold mb-2">快速接入</h2>
        <pre className="bg-slate-950 rounded-lg p-4 text-xs text-slate-300 overflow-x-auto">
{`// npm install none-needed — just fetch

const BASE = "http://localhost:3100";

// 1. 登录获取 cookie
await fetch(BASE + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "demo@opc.com", password: "Demo12345" }),
  credentials: "include"
});

// 2. AI 对话
const res = await fetch(BASE + "/api/ai/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "你好" }),
});
const { answer } = await res.json();
console.log(answer);`}
        </pre>
      </div>

      {/* API Reference */}
      <div className="mb-8">
        <h2 className="font-semibold mb-3">API 参考</h2>
        <div className="space-y-2">
          {docs.map((d) => (
            <div key={`${d.method} ${d.path}`} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-4">
              <span className={`text-xs font-mono px-2 py-1 rounded ${d.method === "GET" ? "bg-green-900 text-green-300" : d.method === "POST" ? "bg-sky-900 text-sky-300" : "bg-red-900 text-red-300"}`}>
                {d.method}
              </span>
              <code className="text-sm text-sky-300 flex-1">{d.path}</code>
              <span className="text-xs text-slate-500 w-32 text-right">{d.desc}</span>
              <button onClick={() => testApi(d.method, d.path, d.body)}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">
                ▶ 测试
              </button>
            </div>
          ))}
        </div>
      </div>

      {testResult && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-semibold text-sm">测试结果</h2>
            <button onClick={() => setTestResult("")} className="text-xs text-slate-500">✕</button>
          </div>
          <pre className="text-xs text-slate-300 whitespace-pre-wrap">{testResult}</pre>
        </div>
      )}
    </div>
  );
}
