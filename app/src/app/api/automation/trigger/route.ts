import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

// Proxies trigger requests to n8n webhooks
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { url, payload } = await req.json();
  if (!url) return NextResponse.json({ error: "n8n webhook URL required" }, { status: 400 });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, userId: session.id, userEmail: session.email }),
    });
    const data = await res.text();
    return NextResponse.json({ ok: true, response: data.slice(0, 200) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
