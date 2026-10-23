import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const items = await prisma.automationRun.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json(items);
}

// 清空当前用户全部执行记录
export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const result = await prisma.automationRun.deleteMany({ where: { userId: session.id } });
  return NextResponse.json({ ok: true, deleted: result.count });
}
