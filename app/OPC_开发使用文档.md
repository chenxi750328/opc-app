# OPC 一人公司 — 全栈开发与使用文档

> 本文档覆盖从环境搭建、全栈开发到业务使用的完整流程。
> 配套演示站点: http://127.0.0.1:3100
> Dify AI 平台: http://127.0.0.1:3002

---

## 一、架构总览

```
┌─────────────────────────────────────────────────────┐
│                   Windows 浏览器                      │
│           http://127.0.0.1:3100                      │
└──────────────────────┬──────────────────────────────┘
                       │ WSL 端口转发
┌──────────────────────┴──────────────────────────────┐
│                    WSL Linux                         │
│                                                      │
│  ┌──────────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Next.js 16   │  │ Dify     │  │ n8n           │  │
│  │ :3100        │──│ :3002    │  │ :5678         │  │
│  │ (SaaS 前端)  │  │ (AI 平台)│  │ (自动化)      │  │
│  └──────┬───────┘  └────┬─────┘  └───────────────┘  │
│         │               │                            │
│  ┌──────┴───────────────┴──────────────────────────┐ │
│  │           PostgreSQL (:5435)                     │ │
│  │    dify DB + opc_saas DB + n8n DB               │ │
│  └─────────────────────────────────────────────────┘ │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │          DeepSeek API (云端)                      ││
│  │    deepseek-v4-pro / deepseek-v4-flash            ││
│  └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
```

---

## 二、开发环境搭建

### 2.1 前置条件

- Windows 10/11 + WSL2 (Ubuntu 22.04)
- Docker Desktop (WSL 集成)
- Node.js 22 (via nvm)
- Git

### 2.2 启动基础设施

```bash
# 1. 启动 PostgreSQL + Dify
cd ~/opc-stack
docker compose -f dify-compose.yml up -d

# 验证
docker ps --format "table {{.Names}}\t{{.Status}}"
# 预期: dify-api, dify-web, dify-nginx, dify-pg, dify-redis, dify-plugin-daemon

# 2. 启动 n8n
docker compose up -d n8n n8n-pg

# 3. 验证所有服务
curl -s http://127.0.0.1:3002/signin  # Dify 登录页
curl -s http://127.0.0.1:5678         # n8n 首页
```

### 2.3 启动 Next.js 开发服务器

```bash
cd ~/opc-app

# 创建 .env 配置文件
cat > .env << 'EOF'
DATABASE_URL="postgresql://opc:opc123@localhost:5435/opc_saas?schema=public"
AUTH_SECRET="JgV8d9gZEtwIvUF2crQBm7ZtwShfz5GwCnZELa26nrY="
AUTH_URL=http://localhost:3100
DIFY_APP_KEY=app-N4AH8SRElDJBDzaJkdT6EpYb
DIFY_API_URL=http://localhost:3002/v1
EOF

# 数据库迁移
DATABASE_URL="postgresql://opc:opc123@localhost:5435/opc_saas?schema=public" npx prisma migrate dev

# 启动开发服务器
npx next dev -p 3100
```

### 2.4 项目结构

```
opc-app/
├── prisma/
│   ├── schema.prisma        # 数据模型 (User/Project/ApiKey/Session)
│   └── config.ts            # Prisma 7 配置
├── src/
│   ├── app/
│   │   ├── layout.tsx       # 全局布局 + 导航 + 认证检查
│   │   ├── page.tsx         # 首页 (Landing Page)
│   │   ├── login/page.tsx   # 登录/注册
│   │   ├── pricing/page.tsx # 定价方案
│   │   └── dashboard/
│   │       ├── page.tsx          # 控制台 (8 模块入口)
│   │       ├── ai/page.tsx       # AI 对话
│   │       ├── content/
│   │       │   ├── page.tsx      # AI 写作
│   │       │   ├── library/      # 内容库
│   │       │   └── products/     # 数字产品变现
│   │       ├── automation/       # n8n 自动化
│   │       ├── media/            # 自媒体运营
│   │       ├── ecommerce/        # 跨境电商
│   │       ├── dev/              # API 文档
│   │       └── stack/            # 研发面板
│   ├── lib/
│   │   ├── auth.ts           # JWT 认证 (jose)
│   │   └── prisma.ts         # Prisma 客户端
│   └── app/api/
│       ├── auth/
│       │   ├── login/route.ts    # 登录/注册
│       │   ├── session/route.ts  # 获取会话
│       │   └── logout/route.ts   # 退出
│       ├── ai/chat/route.ts      # AI 对话 (→ Dify)
│       ├── projects/             # 项目 CRUD
│       ├── keys/                 # API Key 管理
│       ├── upgrade/route.ts      # 方案升级
│       ├── webhook/n8n/route.ts  # n8n 回调接收
│       └── automation/trigger/   # 触发 n8n
├── extension/                    # Chrome 浏览器插件
│   ├── manifest.json
│   ├── popup.html
│   └── popup.js
└── package.json
```

---

## 三、开发流程演示

### 3.1 添加新功能的标准流程

以「自媒体运营」模块为例：

```bash
# Step 1: 创建页面文件
mkdir -p src/app/dashboard/media
```

```tsx
// src/app/dashboard/media/page.tsx
"use client";
import { useState } from "react";

// 模拟数据
const accounts = [
  { platform: "公众号", followers: 3200, posts: 45 },
  { platform: "小红书", followers: 5800, posts: 89 },
];

export default function MediaPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1>📱 自媒体运营</h1>
      {accounts.map(a => (
        <div key={a.platform}>
          {a.platform}: {a.followers} 粉丝, {a.posts} 篇
        </div>
      ))}
    </div>
  );
}
```

```bash
# Step 2: 在导航栏添加入口
# 编辑 src/app/layout.tsx，在 session 块中加入:
# <a href="/dashboard/media">自媒体</a>

# Step 3: 在控制台添加快捷入口
# 编辑 src/app/dashboard/page.tsx 的 quickLinks 数组

# Step 4: 浏览器访问验证
# http://127.0.0.1:3100/dashboard/media
```

### 3.2 添加 API 端点

```bash
# 创建新的 API 路由
mkdir -p src/app/api/analytics
```

```ts
// src/app/api/analytics/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const projects = await prisma.project.count({ where: { userId: session.id } });
  return NextResponse.json({ projects });
}
```

```bash
# 测试新 API
curl -b /tmp/opc-cookies http://127.0.0.1:3100/api/analytics
```

### 3.3 数据库模型变更

```bash
# 1. 编辑 prisma/schema.prisma
# 2. 运行迁移
DATABASE_URL="postgresql://opc:opc123@localhost:5435/opc_saas" npx prisma migrate dev --name add_analytics
# 3. 重新生成客户端
npx prisma generate
```

---

## 四、使用流程演示

### 4.1 场景一：微型 SaaS — 注册到 AI 对话

```
用户操作:
1. 打开 http://127.0.0.1:3100/login
2. 输入邮箱 → 点击「登录 / 注册」
3. 自动跳转到 /dashboard 控制台
4. 点击「AI 对话」→ 输入问题 → AI 回答

API 调用链:
Browser → /api/auth/login → Prisma upsert User → JWT sign → Set-Cookie
Browser → /api/ai/chat → Dify API (:3002/v1) → DeepSeek → 返回回答
```

**API 测试:**
```bash
# 注册
curl -X POST http://127.0.0.1:3100/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@opc.com","password":"Demo12345"}'
# → {"ok":true, "user":{"email":"demo@opc.com","plan":"free"}}

# AI 对话
curl -b /tmp/opc-cookies -X POST http://127.0.0.1:3100/api/ai/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"一人公司选什么赛道"}'
# → AI 返回详细的赛道分析
```

### 4.2 场景二：AI 内容创作

```
用户操作:
1. 控制台 → 点击「内容创作」
2. 选择内容类型（博客/小红书/Twitter）
3. 选择写作风格（专业/幽默/小红书风）
4. 输入主题 → 点击「生成内容」
5. 查看 AI 生成结果 → 点击「复制」
6. 进入「内容库」管理已产出内容
7. 进入「变现」查看数字产品销售数据
```

**API 测试:**
```bash
curl -b /tmp/opc-cookies -X POST http://127.0.0.1:3100/api/ai/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"用小红书风格推荐AI工具，60字内带emoji"}'
# → AI 返回小红书风格文案
```

### 4.3 场景三：Dify AI 平台管理

```
用户操作:
1. 打开 http://127.0.0.1:3002/signin
2. 登录: admin@opc.local
3. 创建 AI 应用 (聊天助手/Agent/工作流)
4. 配置 DeepSeek 模型
5. 发布 → 获取 API Key
6. 将 API Key 配置到 opc-app .env 中
```

---

## 五、Chrome 浏览器插件安装

```
1. 打开 Chrome → 地址栏输入 chrome://extensions
2. 右上角打开「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择目录: \\wsl$\Ubuntu-22.04\home\cx\opc-app\extension
5. 插件出现在工具栏，点击即可使用
6. 快捷键: Ctrl+Shift+O
```

---

## 六、部署到生产环境

```bash
# 1. 构建 Next.js
cd ~/opc-app
npm run build

# 2. 部署到 Vercel (推荐)
npx vercel deploy --prod

# 3. 或部署到自有服务器
npm start -p 3000
# 配合 nginx 反向代理 + SSL

# 4. 数据库迁移到 Supabase / Neon
# 修改 DATABASE_URL 环境变量即可
```

---

## 七、常用命令速查

| 命令 | 用途 |
|------|------|
| `npx next dev -p 3100` | 启动开发服务器 |
| `docker compose up -d dify-nginx` | 启动 Dify |
| `docker compose up -d n8n` | 启动 n8n |
| `npx prisma studio` | 打开数据库管理界面 |
| `npx prisma migrate dev` | 数据库迁移 |
| `curl localhost:3100/api/auth/session -b /tmp/opc-cookies` | 查看当前会话 |

---

## 八、技术栈清单

| 层级 | 技术选型 | 版本 |
|------|---------|------|
| 前端框架 | Next.js (App Router) | 16.2 |
| 语言 | TypeScript | 5.9 |
| CSS | Tailwind CSS | 4 |
| ORM | Prisma | 7.8 |
| 数据库 | PostgreSQL | 15 |
| 认证 | jose (JWT) | - |
| AI 平台 | Dify | 1.4.0 |
| LLM | DeepSeek | V4 Pro/Flash |
| 自动化 | n8n | latest |
| 容器 | Docker Compose | - |
| 部署 | Vercel / 自有服务器 | - |
