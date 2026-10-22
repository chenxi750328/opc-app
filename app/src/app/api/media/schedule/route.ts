import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];
const STATUSES = ["待发布", "已发布", "草稿"];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.scheduleItem.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "无效 JSON" }, { status: 400 });

  const { title, platform, time, status } = body;

  if (typeof title !== "string" || !title.trim() || title.trim().length > 200)
    return NextResponse.json({ error: "标题必填，≤200字" }, { status: 400 });
  if (typeof platform !== "string" || !PLATFORMS.includes(platform))
    return NextResponse.json({ error: `平台须为: ${PLATFORMS.join("/")}` }, { status: 400 });
  if (typeof time !== "string" || !time.trim() || time.trim().length > 50)
    return NextResponse.json({ error: "计划时间必填，≤50字" }, { status: 400 });

  const statusVal = status === undefined ? "待发布" : status;
  if (!STATUSES.includes(statusVal))
    return NextResponse.json({ error: `状态须为: ${STATUSES.join("/")}` }, { status: 400 });

  const item = await prisma.scheduleItem.create({
    data: {
      userId: session.id,
      title: title.trim(),
      platform,
      time: time.trim(),
      status: statusVal,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
