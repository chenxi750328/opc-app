import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TYPES = ["电子书", "模板", "课程", "工具", "专栏"];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.product.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const type = typeof body?.type === "string" ? body.type.trim() : "";
  const desc = typeof body?.desc === "string" ? body.desc.trim() : "";
  const price = Number(body?.price);
  const sales = body?.sales === undefined ? 0 : Number(body?.sales);

  if (!name || name.length > 200) {
    return NextResponse.json({ error: "名称必填，且不超过 200 字" }, { status: 400 });
  }
  if (!TYPES.includes(type)) {
    return NextResponse.json({ error: "类型只能是电子书/模板/课程/工具/专栏" }, { status: 400 });
  }
  if (!desc || desc.length > 500) {
    return NextResponse.json({ error: "简介必填，且不超过 500 字" }, { status: 400 });
  }
  if (!Number.isInteger(price) || price < 0 || price > 100000) {
    return NextResponse.json({ error: "价格须为 0-100000 的整数（单位：元）" }, { status: 400 });
  }
  if (!Number.isInteger(sales) || sales < 0 || sales > 1000000) {
    return NextResponse.json({ error: "销量须为 0-1000000 的整数" }, { status: 400 });
  }

  const item = await prisma.product.create({
    data: { name, type, desc, price, sales, userId: session.id },
  });
  return NextResponse.json(item, { status: 201 });
}
