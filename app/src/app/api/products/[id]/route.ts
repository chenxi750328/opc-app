import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STATUSES = ["已上架", "已下架"];
const TYPES = ["电子书", "模板", "课程", "工具", "专栏"];

async function findOwned(id: string, sessionId: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing || existing.userId !== sessionId) return null;
  return existing;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);

  const data: { status?: string; price?: number; type?: string; sales?: number } = {};

  if (body?.status !== undefined) {
    if (typeof body.status !== "string" || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "状态只能是已上架或已下架" }, { status: 400 });
    }
    data.status = body.status;
  }

  if (body?.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 0 || price > 100000) {
      return NextResponse.json({ error: "价格须为 0–100000 之间的整数（元）" }, { status: 400 });
    }
    data.price = price;
  }

  if (body?.type !== undefined) {
    if (typeof body.type !== "string" || !TYPES.includes(body.type)) {
      return NextResponse.json({ error: `产品类型须为：${TYPES.join("、")}` }, { status: 400 });
    }
    data.type = body.type;
  }

  if (body?.sales !== undefined) {
    const sales = Number(body.sales);
    if (!Number.isInteger(sales) || sales < 0 || sales > 1000000) {
      return NextResponse.json({ error: "销量须为 0–1000000 之间的整数" }, { status: 400 });
    }
    data.sales = sales;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "没有可更新的字段" }, { status: 400 });
  }

  const item = await prisma.product.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
