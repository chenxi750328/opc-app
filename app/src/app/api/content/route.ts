import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.content.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  const type = typeof body?.type === "string" ? body.type.trim() : "";
  const tone = typeof body?.tone === "string" ? body.tone.trim() : "";
  const platform = typeof body?.platform === "string" ? body.platform.trim() : "";

  if (!title || title.length > 200) {
    return NextResponse.json({ error: "标题必填，且不超过 200 字" }, { status: 400 });
  }
  if (!text || text.length > 40000) {
    return NextResponse.json({ error: "正文必填，且不超过 40000 字" }, { status: 400 });
  }
  if (!type || type.length > 40 || !tone || tone.length > 40) {
    return NextResponse.json({ error: "类型和风格必填" }, { status: 400 });
  }
  if (!PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "不支持的平台" }, { status: 400 });
  }

  const item = await prisma.content.create({
    data: { title, body: text, type, tone, platform, userId: session.id },
  });
  return NextResponse.json(item, { status: 201 });
}
