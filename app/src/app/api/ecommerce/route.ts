import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["Amazon", "Shopify", "Temu", "AliExpress", "eBay"];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.ecommerceProduct.findMany({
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
  const platform = typeof body?.platform === "string" ? body.platform.trim() : "";
  const price = Number(body?.price);
  const cost = Number(body?.cost);
  const sales = body?.sales === undefined ? 0 : Number(body?.sales);

  if (!name || name.length > 100) {
    return NextResponse.json({ error: "名称必填，且不超过 100 字" }, { status: 400 });
  }
  if (!PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: `平台须为：${PLATFORMS.join("、")}` }, { status: 400 });
  }
  if (!Number.isInteger(price) || price < 1 || price > 10000000) {
    return NextResponse.json({ error: "售价须为 1–10000000 的美分整数（如 $29.99 填 2999）" }, { status: 400 });
  }
  if (!Number.isInteger(cost) || cost < 0 || cost > 10000000) {
    return NextResponse.json({ error: "成本须为 0–10000000 的美分整数（如 $5.50 填 550）" }, { status: 400 });
  }
  if (cost >= price) {
    return NextResponse.json({ error: "成本须低于售价，否则没有利润" }, { status: 400 });
  }
  if (!Number.isInteger(sales) || sales < 0 || sales > 100000000) {
    return NextResponse.json({ error: "销量须为 0–100000000 的整数" }, { status: 400 });
  }

  const item = await prisma.ecommerceProduct.create({
    data: { name, platform, price, cost, sales, userId: session.id },
  });
  return NextResponse.json(item, { status: 201 });
}
