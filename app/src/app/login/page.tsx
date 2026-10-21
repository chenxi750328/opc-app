"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    setSuccess("");
    
    if (!email.includes("@")) {
      setError("请输入有效的邮箱地址");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.ok) {
        setSuccess("登录成功，正在跳转...");
        setTimeout(() => { window.location.href = "/dashboard"; }, 500);
      } else {
        setError(data.error || "登录失败");
      }
    } catch {
      setError("网络错误，请检查服务是否启动");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-8">
        <h1 className="text-2xl font-bold text-center mb-2">登录 OPC SaaS</h1>
        <p className="text-sm text-slate-400 text-center mb-8">
          一人公司的 AI 工作台
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="you@example.com"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-sky-500"
              autoComplete="email"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="演示模式，可不填"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-sky-500"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-sm text-red-300">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-900/30 border border-emerald-800 rounded-lg p-3 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 py-2.5 rounded-lg font-semibold transition-colors"
          >
            {loading ? "处理中..." : "登录 / 注册"}
          </button>
        </div>

        <p className="text-xs text-slate-500 text-center mt-6">
          首次输入邮箱自动注册。演示模式，密码可选。
        </p>
        <p className="text-xs text-slate-600 text-center mt-2">
          演示账号：demo@opc.com
        </p>
      </div>
    </div>
  );
}
