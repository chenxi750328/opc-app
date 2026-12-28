# OPC 一人公司 SaaS

一人公司经营工作台:AI 内容创作、自媒体运营、跨境电商、自动化工作流,本地一键部署。

## 目录结构

```
opc/
├── app/               # Next.js 16 主应用（Prisma 7 + JWT 认证）
│   ├── src/           # 页面 + API 路由
│   ├── prisma/        # 数据模型与迁移
│   ├── extension/     # 浏览器扩展
│   ├── OPC_开发使用文档.md
│   └── OPC_系统设计文档.md / .pdf
├── stack/             # 本地基础设施 Docker Compose
│   ├── dify-compose.yml    # Dify（AI 平台）
│   ├── docker-compose.yml  # n8n（自动化）
│   ├── extra-compose.yml   # Chatwoot（客服）
│   ├── light-compose.yml   # Grafana/listmonk/Plausible
│   └── supabase-compose.yml
└── progress-report/   # 项目进展报告站点（静态 HTML）
```

## 快速开始

### 1. 启动基础设施

```bash
cd stack
docker compose -f dify-compose.yml up -d      # Dify
docker compose up -d n8n n8n-pg               # n8n
```

### 2. 启动应用

```bash
cd app
cp .env.example .env   # 按需修改数据库连接、Dify key 等
npm install
npx prisma migrate deploy
npx next dev -p 3100
```

详细步骤见 `app/OPC_开发使用文档.md`,架构设计见 `app/OPC_系统设计文档.md`。

## 技术栈

- **前端/后端**: Next.js 16(App Router)+ TypeScript
- **数据库**: PostgreSQL 16 + Prisma 7
- **AI**: Dify(本地部署,deepseek-chat)
- **自动化**: n8n
- **客服**: Chatwoot

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
