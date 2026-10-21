import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const KEY_LIMITS: Record<string, number> = { free: 1, pro: 10, enterprise: Infinity };

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await prisma.apiKey.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, key: true, createdAt: true },
  });
  return NextResponse.json(keys);
}

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const count = await prisma.apiKey.count({ where: { userId: session.id } });
  const limit = KEY_LIMITS[session.plan] ?? 1;
  if (count >= limit) {
    return NextResponse.json({ error: `当前套餐最多 ${limit} 个密钥。请升级套餐。` }, { status: 403 });
  }

  const raw = crypto.randomBytes(24).toString("hex");
  const key = `opc_${raw}`;

  const apiKey = await prisma.apiKey.create({
    data: { key, userId: session.id },
  });
  return NextResponse.json(apiKey, { status: 201 });
}
