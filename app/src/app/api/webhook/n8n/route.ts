import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { collectDailyStats, statsToText } from "@/lib/automation";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";

/**
 * n8n 工作流向这里 POST 数据。
 * - 若设置了 WEBHOOK_SECRET，请求头 x-opc-secret 必须匹配（401）。
 * - daily_report：返回该用户真实统计数据（供 n8n 继续处理），不再凭空造项目。
 */
export async function POST(req: NextRequest) {
  if (WEBHOOK_SECRET) {
    const provided = req.headers.get("x-opc-secret") || "";
    if (provided !== WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
    }
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const event = body.event || "unknown";
  const userId = typeof body.userId === "string" ? body.userId : "";

  switch (event) {
    case "daily_report": {
      if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      const stats = await collectDailyStats(userId);
      await prisma.automationRun.create({
        data: {
          userId,
          name: "daily_report",
          source: "n8n webhook",
          status: "成功",
          detail: statsToText(stats),
          durationMs: 0,
        },
      }).catch(() => {});
      return NextResponse.json({ ok: true, event: "daily_report", stats, detail: statsToText(stats) });
    }

    case "ping":
      return NextResponse.json({ ok: true, time: new Date().toISOString() });

    default:
      return NextResponse.json({ ok: true, event, received: body });
  }
}
