import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "OPC SaaS — 一人公司 MVP",
  description: "AI-powered SaaS built by one person",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="zh-CN">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <nav className="border-b border-slate-800 px-6 py-3 flex justify-between items-center">
          <Link href="/" className="font-bold text-lg text-sky-400">
            OPC SaaS
          </Link>
          <div className="flex gap-4 text-sm text-slate-400 items-center">
            <Link href="/pricing">定价</Link>
            {session ? (
              <>
                <Link href="/dashboard">控制台</Link>
                <Link href="/dashboard/ai">AI 对话</Link>
                <Link href="/dashboard/content">内容创作</Link>
                <Link href="/dashboard/automation">自动化</Link>
                <Link href="/dashboard/settings">设置</Link>
                <span className="text-slate-600">|</span>
                <span className="text-slate-500">{session.email}</span>
                <form action="/api/auth/logout" method="POST">
                  <button className="text-slate-500 hover:text-slate-300">
                    退出
                  </button>
                </form>
              </>
            ) : (
              <Link href="/login" className="text-sky-400 hover:text-sky-300">
                登录
              </Link>
            )}
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
