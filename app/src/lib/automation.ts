import { prisma } from "@/lib/prisma";

export interface DailyStats {
  projects: number;
  aiCalls: number;
  contentTotal: number;
  contentPublished: number;
  productRevenueCny: number; // 内容变现收入（元）
  productSales: number;
  ecoProfitUsdCents: number; // 跨境利润（美分）
  ecoSales: number;
  socialAccounts: number;
  schedulePublished: number;
}

/** 从数据库实时统计该用户的真实经营数据（不造假，全来自落库记录） */
export async function collectDailyStats(userId: string): Promise<DailyStats> {
  const [projects, aiCalls, contentTotal, contentPublished, productAgg, ecoAgg, socialAccounts, schedulePublished] =
    await Promise.all([
      prisma.project.count({ where: { userId } }),
      prisma.project.aggregate({ where: { userId }, _sum: { aiCalls: true } }),
      prisma.content.count({ where: { userId } }),
      prisma.content.count({ where: { userId, status: "已发布" } }),
      prisma.product.findMany({ where: { userId, status: "已上架" } }),
      prisma.ecommerceProduct.findMany({ where: { userId, status: "在售" } }),
      prisma.socialAccount.count({ where: { userId, status: "活跃" } }),
      prisma.scheduleItem.count({ where: { userId, status: "已发布" } }),
    ]);

  const productRevenueCny = productAgg.reduce((s, p) => s + p.price * p.sales, 0);
  const productSales = productAgg.reduce((s, p) => s + p.sales, 0);
  const ecoProfitUsdCents = ecoAgg.reduce((s, p) => s + Math.max(p.price - p.cost, 0) * p.sales, 0);
  const ecoSales = ecoAgg.reduce((s, p) => s + p.sales, 0);

  return {
    projects,
    aiCalls: aiCalls._sum.aiCalls ?? 0,
    contentTotal,
    contentPublished,
    productRevenueCny,
    productSales,
    ecoProfitUsdCents,
    ecoSales,
    socialAccounts,
    schedulePublished,
  };
}

export function statsToText(s: DailyStats): string {
  return [
    `项目数 ${s.projects}（累计 AI 调用 ${s.aiCalls} 次）`,
    `内容库 ${s.contentTotal} 篇，其中已发布 ${s.contentPublished} 篇`,
    `内容变现产品已售 ${s.productSales} 件，收入 ¥${s.productRevenueCny}`,
    `跨境电商售出 ${s.ecoSales} 件，估算毛利 $${(s.ecoProfitUsdCents / 100).toFixed(2)}`,
    `活跃自媒体账号 ${s.socialAccounts} 个，已发布排期内容 ${s.schedulePublished} 条`,
  ].join("；");
}

const DIFY_API = process.env.DIFY_API_URL || "http://localhost:3002/v1";
const DIFY_APP_KEY = process.env.DIFY_APP_KEY || "app-default";

/** 调 Dify（DeepSeek）基于真实统计数据生成周报 */
export async function generateWeeklyReport(userId: string): Promise<{ answer: string; error?: string }> {
  const stats = await collectDailyStats(userId);
  const prompt = `你是一名一人公司（OPC）的 AI 运营助手。以下是我最近一周的真实经营数据：
${statsToText(stats)}

请生成一份简洁的 AI 周报（200 字以内），包含：数据摘要、一个值得注意的点、下周一个可执行的改进建议。语气直接，不客套，不编造数据。`;

  try {
    const res = await fetch(`${DIFY_API}/chat-messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DIFY_APP_KEY}`,
      },
      body: JSON.stringify({
        inputs: {},
        query: prompt,
        response_mode: "blocking",
        user: userId,
      }),
    });
    const data = await res.json();
    return { answer: data.answer || "Dify 未返回内容" };
  } catch (e) {
    return { answer: "", error: `AI 服务不可用：${(e as Error).message}` };
  }
}
