"use client";

import { useEffect, useState } from "react";

type SessionUser = { email: string; name?: string | null; plan: string };

export default function SettingsPage() {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/session").then(r => r.json()).then(u => {
      if (u?.email) setUser(u);
    });
  }, []);

  async function upgrade(plan: string) {
    const res = await fetch("/api/upgrade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    if (res.ok) {
      const d = await res.json();
      setUser(prev => (prev ? { ...prev, plan: d.plan } : prev));
    }
  }

  if (!user) return <div className="max-w-2xl mx-auto px-6 py-24 text-center text-slate-500">加载中...</div>;

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-8">账户设置</h1>

      {/* Profile */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-4">基本信息</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500 mb-1">邮箱</p>
            <p>{user.email}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1">昵称</p>
            <p>{user.name || "未设置"}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1">当前套餐</p>
            <span className="bg-sky-900 text-sky-300 px-2 py-0.5 rounded text-xs">
              {user.plan?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Plan */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="font-semibold mb-4">套餐管理</h2>
        <div className="flex gap-3">
          {["free", "pro", "enterprise"].map(plan => (
            <button
              key={plan}
              onClick={() => upgrade(plan)}
              disabled={user.plan === plan}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                user.plan === plan
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-sky-500 hover:bg-sky-400 text-white"
              }`}
            >
              {plan === "free" ? "Free ¥0" : plan === "pro" ? "Pro ¥99/月" : "Enterprise ¥499/月"}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-4">演示模式：点击即可切换套餐。</p>
      </div>
    </div>
  );
}
