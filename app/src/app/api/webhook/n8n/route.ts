import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// n8n webhooks call this endpoint to interact with the SaaS
export async function POST(req: NextRequest) {
  const body = await req.json();
  const event = body.event || "unknown";

  switch (event) {
    case "daily_report": {
      // n8n sends daily summary → store in DB
      const { userId, summary } = body;
      if (userId && summary) {
        await prisma.project.create({
          data: {
            name: `日报 ${new Date().toLocaleDateString("zh-CN")}`,
            userId,
          },
        });
      }
      return NextResponse.json({ ok: true, event: "daily_report_stored" });
    }

    case "cleanup": {
      // n8n triggers cleanup of old data
      const count = await prisma.project.count();
      return NextResponse.json({ ok: true, projectCount: count });
    }

    case "ping":
      return NextResponse.json({ ok: true, time: new Date().toISOString() });

    default:
      return NextResponse.json({ ok: true, event, received: body });
  }
}
