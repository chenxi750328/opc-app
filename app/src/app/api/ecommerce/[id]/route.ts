import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["Amazon", "Shopify", "Temu", "AliExpress", "eBay"];
const STATUSES = ["在售", "停售"];

async function findOwned(id: string, sessionId: string) {
  const existing = await prisma.ecommerceProduct.findUnique({ where: { id } });
  if (!existing || existing.userId !== sessionId) return null;
  return existing;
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
  const data: {
    status?: string;
    platform?: string;
    price?: number;
    cost?: number;
    sales?: number;
  } = {};

  if (body?.status !== undefined) {
    if (typeof body.status !== "string" || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "状态只能是 在售 或 停售" }, { status: 400 });
    }
    data.status = body.status;
  }
  if (body?.platform !== undefined) {
    if (typeof body.platform !== "string" || !PLATFORMS.includes(body.platform)) {
      return NextResponse.json({ error: `平台须为：${PLATFORMS.join("、")}` }, { status: 400 });
    }
    data.platform = body.platform;
  }
  if (body?.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 1 || price > 10000000) {
      return NextResponse.json({ error: "售价须为 1–10000000 的美分整数" }, { status: 400 });
    }
    data.price = price;
  }
  if (body?.cost !== undefined) {
    const cost = Number(body.cost);
    if (!Number.isInteger(cost) || cost < 0 || cost > 10000000) {
      return NextResponse.json({ error: "成本须为 0–10000000 的美分整数" }, { status: 400 });
    }
    data.cost = cost;
  }
  if (body?.sales !== undefined) {
    const sales = Number(body.sales);
    if (!Number.isInteger(sales) || sales < 0 || sales > 100000000) {
      return NextResponse.json({ error: "销量须为 0–100000000 的整数" }, { status: 400 });
    }
    data.sales = sales;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "没有可更新的字段" }, { status: 400 });
  }

  // 改价后仍须保证成本 < 售价
  const nextPrice = data.price ?? existing.price;
  const nextCost = data.cost ?? existing.cost;
  if (nextCost >= nextPrice) {
    return NextResponse.json({ error: "成本须低于售价，否则没有利润" }, { status: 400 });
  }

  const item = await prisma.ecommerceProduct.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await findOwned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.ecommerceProduct.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
