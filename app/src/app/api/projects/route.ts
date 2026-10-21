import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLAN_LIMITS: Record<string, number> = { free: 3, pro: Infinity, enterprise: Infinity };

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name } = await req.json();
  if (!name?.trim()) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const count = await prisma.project.count({ where: { userId: session.id } });
  const limit = PLAN_LIMITS[session.plan] ?? 3;
  if (count >= limit) {
    return NextResponse.json({ error: `当前套餐最多创建 ${limit} 个项目。请升级套餐。` }, { status: 403 });
  }

  const project = await prisma.project.create({
    data: { name: name.trim(), userId: session.id },
  });
  return NextResponse.json(project, { status: 201 });
}
