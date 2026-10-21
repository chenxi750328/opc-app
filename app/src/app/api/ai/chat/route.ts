import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DIFY_API = process.env.DIFY_API_URL || "http://localhost:3002/v1";
const DIFY_APP_KEY = process.env.DIFY_APP_KEY || "app-default";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { message } = await req.json();
  if (!message?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });

  try {
    const res = await fetch(`${DIFY_API}/chat-messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DIFY_APP_KEY}`,
      },
      body: JSON.stringify({
        inputs: {},
        query: message,
        response_mode: "blocking",
        user: session.id,
      }),
    });

    const data = await res.json();
    return NextResponse.json({ answer: data.answer || "Dify 未配置或返回为空" });
  } catch {
    return NextResponse.json({ answer: "AI 服务暂不可用，请确认 Dify 已启动并已创建应用。" });
  }
}
