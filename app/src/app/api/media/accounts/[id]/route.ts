import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];
const STATUSES = ["活跃", "暂停"];

async function findOwned(id: string, sessionId: string) {
  const item = await prisma.socialAccount.findUnique({ where: { id } });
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

  if (body.platform !== undefined) {
    if (typeof body.platform !== "string" || !PLATFORMS.includes(body.platform))
      return NextResponse.json({ error: `平台须为: ${PLATFORMS.join("/")}` }, { status: 400 });
    data.platform = body.platform;
  }
  if (body.handle !== undefined) {
    if (typeof body.handle !== "string" || !body.handle.trim() || body.handle.trim().length > 100)
      return NextResponse.json({ error: "账号名必填，≤100字" }, { status: 400 });
    data.handle = body.handle.trim();
  }
  if (body.followers !== undefined) {
    if (!Number.isInteger(body.followers) || body.followers < 0 || body.followers > 999_999_999)
      return NextResponse.json({ error: "粉丝数须为 0–999999999 之间的整数" }, { status: 400 });
    data.followers = body.followers;
  }
  if (body.posts !== undefined) {
    if (!Number.isInteger(body.posts) || body.posts < 0 || body.posts > 9_999_999)
      return NextResponse.json({ error: "内容数须为 0–9999999 之间的整数" }, { status: 400 });
    data.posts = body.posts;
  }
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status))
      return NextResponse.json({ error: `状态须为: ${STATUSES.join("/")}` }, { status: 400 });
    data.status = body.status;
  }

  if (Object.keys(data).length === 0)
    return NextResponse.json({ error: "无可更新字段" }, { status: 400 });

  const updated = await prisma.socialAccount.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.socialAccount.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
