export default function HomePage() {
  return (
    <section className="max-w-4xl mx-auto px-6 py-24 text-center">
      <h1 className="text-5xl font-bold mb-6">
        <span className="text-sky-400">一人公司</span> SaaS 启动模板
      </h1>
      <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
        Next.js + Prisma + Supabase + Dify AI + LemonSqueezy 支付。
        一个人，从零到 $10K MRR 的全栈基础设施。
      </p>
      <div className="flex gap-4 justify-center">
        <a href="/dashboard" className="bg-sky-500 hover:bg-sky-400 px-6 py-3 rounded-lg font-semibold">
          开始使用
        </a>
        <a href="/pricing" className="border border-slate-700 hover:border-slate-500 px-6 py-3 rounded-lg">
          查看定价
        </a>
      </div>

      <div className="mt-20 grid grid-cols-3 gap-6 text-left">
        {[
          { title: "AI 驱动", desc: "Dify 平台提供 AI 能力，聊天机器人、知识库、工作流一键集成" },
          { title: "自动运营", desc: "n8n 处理后台任务——邮件、通知、数据备份，7×24 无人值守" },
          { title: "即时收费", desc: "LemonSqueezy 零门槛接入支付，全球税务自动合规" },
        ].map((f) => (
          <div key={f.title} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
