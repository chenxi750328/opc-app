import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLATFORMS = ["公众号", "知乎", "小红书", "Twitter", "抖音", "B站"];
const STATUSES = ["活跃", "暂停"];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.socialAccount.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "无效 JSON" }, { status: 400 });

  const { platform, handle, followers, posts, status } = body;

  if (typeof platform !== "string" || !PLATFORMS.includes(platform))
    return NextResponse.json({ error: `平台须为: ${PLATFORMS.join("/")}` }, { status: 400 });
  if (typeof handle !== "string" || !handle.trim() || handle.trim().length > 100)
    return NextResponse.json({ error: "账号名必填，≤100字" }, { status: 400 });

  const followersNum = followers === undefined ? 0 : followers;
  if (!Number.isInteger(followersNum) || followersNum < 0 || followersNum > 999_999_999)
    return NextResponse.json({ error: "粉丝数须为 0–999999999 之间的整数" }, { status: 400 });

  const postsNum = posts === undefined ? 0 : posts;
  if (!Number.isInteger(postsNum) || postsNum < 0 || postsNum > 9_999_999)
    return NextResponse.json({ error: "内容数须为 0–9999999 之间的整数" }, { status: 400 });

  const statusVal = status === undefined ? "活跃" : status;
  if (!STATUSES.includes(statusVal))
    return NextResponse.json({ error: `状态须为: ${STATUSES.join("/")}` }, { status: 400 });

  const item = await prisma.socialAccount.create({
    data: {
      userId: session.id,
      platform,
      handle: handle.trim(),
      followers: followersNum,
      posts: postsNum,
      status: statusVal,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
