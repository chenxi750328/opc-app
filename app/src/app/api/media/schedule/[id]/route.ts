import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];
const STATUSES = ["待发布", "已发布", "草稿"];

async function findOwned(id: string, sessionId: string) {
  const item = await prisma.scheduleItem.findUnique({ where: { id } });
  if (!item || item.userId !== sessionId) return null;
  return item;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const item = await findOwned(id, session.id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "无效 JSON" }, { status: 400 });

  const data: Record<string, unknown> = {};

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 200)
      return NextResponse.json({ error: "标题必填，≤200字" }, { status: 400 });
    data.title = body.title.trim();
  }
  if (body.platform !== undefined) {
    if (typeof body.platform !== "string" || !PLATFORMS.includes(body.platform))
      return NextResponse.json({ error: `平台须为: ${PLATFORMS.join("/")}` }, { status: 400 });
    data.platform = body.platform;
  }
  if (body.time !== undefined) {
    if (typeof body.time !== "string" || !body.time.trim() || body.time.trim().length > 50)
      return NextResponse.json({ error: "计划时间必填，≤50字" }, { status: 400 });
    data.time = body.time.trim();
  }
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status))
      return NextResponse.json({ error: `状态须为: ${STATUSES.join("/")}` }, { status: 400 });
    data.status = body.status;
  }

  if (Object.keys(data).length === 0)
    return NextResponse.json({ error: "无可更新字段" }, { status: 400 });

  const updated = await prisma.scheduleItem.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.scheduleItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
