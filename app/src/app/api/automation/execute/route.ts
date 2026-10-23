import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { collectDailyStats, statsToText, generateWeeklyReport } from "@/lib/automation";

const KNOWN_NAMES = ["daily_report", "ai_weekly_report", "sync_projects", "ping"];

async function recordRun(
  userId: string,
  name: string,
  source: string,
  status: "成功" | "失败",
  detail: string,
  durationMs: number,
) {
  try {
    await prisma.automationRun.create({
      data: { userId, name, source, status, detail, durationMs },
    });
  } catch {
    // 记录失败不阻断主流程
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name : "";
  if (!KNOWN_NAMES.includes(name)) {
    return NextResponse.json({ error: `未知自动化，支持: ${KNOWN_NAMES.join(", ")}` }, { status: 400 });
  }

  const t0 = Date.now();
  const source = "页面";

  switch (name) {
    case "daily_report": {
      const stats = await collectDailyStats(session.id);
      const detail = statsToText(stats);
      await recordRun(session.id, name, source, "成功", detail, Date.now() - t0);
      return NextResponse.json({ ok: true, name, stats, detail });
    }

    case "ai_weekly_report": {
      const result = await generateWeeklyReport(session.id);
      if (result.error) {
        await recordRun(session.id, name, source, "失败", result.error, Date.now() - t0);
        return NextResponse.json({ ok: false, name, error: result.error }, { status: 502 });
      }
      // 周报存入内容库（真实落库，可在内容库页查看）
      const content = await prisma.content.create({
        data: {
          title: `AI 周报 ${new Date().toLocaleDateString("zh-CN")}`,
          body: result.answer,
          type: "周报",
          tone: "数据分析",
          platform: "公众号",
          status: "草稿",
          userId: session.id,
        },
      });
      const detail = `已生成周报并存入内容库（${result.answer.length} 字）`;
      await recordRun(session.id, name, source, "成功", detail, Date.now() - t0);
      return NextResponse.json({ ok: true, name, report: result.answer, contentId: content.id });
    }

    case "sync_projects": {
      // 诚实：未配置外部同步目标（Notion/飞书等），不假装执行成功
      const detail = "未配置外部同步目标，请在 n8n 工作流中设置目标后再触发";
      await recordRun(session.id, name, source, "失败", detail, Date.now() - t0);
      return NextResponse.json({ ok: false, name, error: detail }, { status: 400 });
    }

    case "ping": {
      const detail = "链路正常";
      await recordRun(session.id, name, source, "成功", detail, Date.now() - t0);
      return NextResponse.json({ ok: true, name, time: new Date().toISOString() });
    }
  }
}
