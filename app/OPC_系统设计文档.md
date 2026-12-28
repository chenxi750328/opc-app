# OPC 一人公司操作系统 — 系统设计文档

> 版本: v2.0 | 日期: 2026-08-03 | 基于实际部署验证

---

## 一、系统定位

OPC（One-Person Company）是一人公司的**全栈操作系统**。它不仅是一套 SaaS 工具集合，更是一人公司的数字化大脑——覆盖从产品构建、AI 能力接入、业务自动化、模型优化到公司治理的完整生命周期。

当前已部署并验证的核心能力：

| 层级 | 组件 | 生产就绪 |
|------|------|---------|
| SaaS 外壳 | Next.js 16 + Prisma 7 + PostgreSQL + JWT | ✅ |
| AI 中台 | Dify 1.4.0 + DeepSeek V4 | ✅ |
| 自动化引擎 | n8n | ✅ |
| 基础设施 | Docker Compose (PostgreSQL × 3, Redis, Weaviate) | ✅ |
| 支付 | LemonSqueezy（设计完成，待接入） | 📋 |
| 模型训练 | Fine-tuning Pipeline（设计完成） | 📋 |
| 多 Agent | Multi-Agent Orchestration（设计完成） | 📋 |
| 公司治理 | Decision Log + OKR + Finance（设计完成） | 📋 |

---

## 二、系统总架构

### 2.1 分层架构

```
┌──────────────────────────────────────────────────────────────────┐
│                        展示层 (Presentation)                      │
│                                                                  │
│  Windows 浏览器 ─── http://127.0.0.1:3100 ─── Chrome 插件        │
│  飞书/微信/邮件 ←── n8n 消息推送                                  │
└───────────────────────────────┬──────────────────────────────────┘
                                │
┌───────────────────────────────┴──────────────────────────────────┐
│                       应用层 (Application)                        │
│                                                                  │
│  ┌──────────────────── Next.js 16 SaaS ────────────────────────┐ │
│  │                                                              │ │
│  │  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌───────────┐     │ │
│  │  │ 认证模块  │ │ AI 对话   │ │ 项目管理 │ │ API Key   │     │ │
│  │  │ JWT+jose │ │ → Dify   │ │ CRUD     │ │ 管理      │     │ │
│  │  └──────────┘ └───────────┘ └──────────┘ └───────────┘     │ │
│  │                                                              │ │
│  │  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌───────────┐     │ │
│  │  │ 内容创作  │ │ 自动化    │ │ 公司治理  │ │ 模型训练  │     │ │
│  │  │ AI 写作  │ │ n8n 触发 │ │ OKR+财务 │ │ Fine-tune│     │ │
│  │  └──────────┘ └───────────┘ └──────────┘ └───────────┘     │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌──────────────── Dify AI 中台 ────────────────────────────────┐ │
│  │  Knowledge Base │ RAG Pipeline │ Agent Framework │ Workflow  │ │
│  │  Chat Application │ API Publishing │ Model Provider Mgmt     │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌──────────────── n8n 自动化引擎 ───────────────────────────────┐ │
│  │  Webhook Trigger │ Cron Scheduler │ HTTP Request │ Email      │ │
│  │  Database Query │ Code Node │ AI Transform (via Dify API)    │ │
│  └──────────────────────────────────────────────────────────────┘ │
└───────────────────────────────┬──────────────────────────────────┘
                                │
┌───────────────────────────────┴──────────────────────────────────┐
│                       数据层 (Data)                                │
│                                                                  │
│  ┌───────────────────┐  ┌───────────────────┐                    │
│  │ PostgreSQL :5435  │  │ PostgreSQL :5433  │                    │
│  │ · opc_saas        │  │ · n8n             │                    │
│  │ · dify            │  │ 工作流+执行记录    │                    │
│  └───────────────────┘  └───────────────────┘                    │
│                                                                  │
│  ┌───────────────────┐  ┌───────────────────┐                    │
│  │ Redis :6381       │  │ Weaviate (向量)   │                    │
│  │ Dify 缓存/队列    │  │ Dify 知识库检索   │                    │
│  └───────────────────┘  └───────────────────┘                    │
└───────────────────────────────┬──────────────────────────────────┘
                                │
┌───────────────────────────────┴──────────────────────────────────┐
│                      外部服务层 (External)                         │
│                                                                  │
│  DeepSeek API  │  LemonSqueezy  │  Vercel    │  Supabase         │
│  (LLM 推理)    │  (支付)        │  (部署)    │  (云端 PG)        │
└──────────────────────────────────────────────────────────────────┘
```

### 2.2 数据流总览

系统中三条核心数据流定义了组件间的协作关系：

**认证流 (Auth Flow):**

```
用户输入 email → POST /api/auth/login
  → Prisma: findUnique / create User
  → createSession({id, email, name, plan})
    → jose: SignJWT({alg: HS256}, 30d)
  → Set-Cookie: opc-session=<JWT> (HttpOnly, SameSite=Lax)

后续每个请求:
  → layout.tsx: getSession()
    → cookies().get("opc-session")
    → jwtVerify(token, SECRET)
    → 返回 SessionUser 或 null → 控制导航栏显示
```

**AI 推理流 (Inference Flow):**

```
用户输入消息 → POST /api/ai/chat → getSession() 验证
  → fetch Dify /v1/chat-messages
    → Dify Agent/Workflow 编排
    → plugin-daemon → DeepSeek API (HTTPS, 需代理)
    ← AI 回答逐 token 返回
  → NextResponse.json({answer})
  → 前端实时渲染
```

**自动化流 (Automation Flow):**

```
方向一: 外部事件 → SaaS
  n8n Webhook(手动) / Cron(定时) / Email(收件触发)
  → HTTP Request → POST /api/webhook/n8n
  → Prisma: 创建/更新业务数据

方向二: SaaS → 外部通知
  用户注册 → POST /api/auth/login
  → fetch n8n Webhook
  → n8n Workflow: 欢迎邮件 + 飞书通知 + Notion 新建
```

---

## 三、组件职责矩阵

### 3.1 Dify 与 n8n —— 明确分工

这是最容易被混淆的两个组件。它们的"工作流"概念本质上完全不同。

| 维度 | Dify | n8n |
|------|------|-----|
| **核心能力** | LLM 推理编排 | 业务流程自动化 |
| **"工作流"含义** | AI 思维链：检索→推理→生成→检查 | 业务管道：触发→处理→判断→输出 |
| **决策方式** | **AI 判断**（需要理解和推理） | **规则判断**（确定的 if-else） |
| **输入** | 自然语言，模糊的，非结构化 | 结构化事件，API 调用，定时触发 |
| **输出不确定性** | 高（AI 生成内容有随机性） | 低（规则执行结果确定） |
| **典型场景** | "用户问了个问题 → 查知识库 → AI 回答" | "每天早上8点 → 拉 RSS → 调 Dify API → 同步到飞书" |

**错误用法 vs 正确用法:**

```
❌ 用 n8n 做 AI 逻辑:
   n8n 收到用户消息 → if 包含"价格" → 调价格API
                   → if 包含"退款" → 调退款API
                   → if 包含... (永远枚举不完)
   问题: n8n 不理解自然语言，只能穷举关键词

✅ 正确的协作模式:
   Dify 收到用户消息 → AI 理解意图 → 返回结构化指令 →
   n8n 收到指令 → 执行业务操作（发邮件/写数据库/通知）
   本质: Dify 负责"理解"，n8n 负责"执行"
```

**协作流水线示例:**

```
每天 08:00
  → n8n Cron Trigger 触发
  → n8n HTTP Request: GET RSS Feed
  → n8n HTTP Request: POST Dify API（"把这几篇文章总结成日报"）
  → Dify Workflow:
    1. 知识检索节点: 查之前的日报风格
    2. LLM 节点: DeepSeek 生成摘要
    3. 代码节点: 格式化 Markdown
  → 返回格式化日报
  → n8n: 发送飞书消息 + 存入 Notion 数据库
```

**职责边界:**

| | Dify 做 | n8n 做 |
|------|---------|--------|
| 知识库 RAG | ✅ 向量检索+重排序 | ❌ |
| Prompt 管理 | ✅ 版本化+变量模板 | ❌ |
| AI Agent 推理 | ✅ ReAct/Tool-use | ❌ |
| 定时任务 | ⚠️ 有限的 cron | ✅ 完整 Cron 表达式 |
| 跨系统集成 | ⚠️ 仅 HTTP | ✅ 500+ 连接器 |
| 邮件/飞书/微信 | ❌ | ✅ |
| 数据库操作 | ❌ | ✅ SQL 节点 |
| 错误重试/监控 | ⚠️ 基础 | ✅ 完整 |

---

## 四、场景化设计

### 4.1 场景一：微型 SaaS 产品

**目标用户:** 独立开发者，用 OPC 从零搭建自己的 SaaS 产品并开始收费。

**页面覆盖:**
- `/login` — 邮箱一键登录/注册（演示模式无需密码）
- `/pricing` — Free / Pro / Enterprise 三档定价
- `/dashboard` — 控制台，展示 8 个功能模块
- `/dashboard/ai` — AI 对话界面
- `/dashboard/settings` — 账户设置

**数据流:**

```
用户访问 /login
  → 输入 demo@opc.com → 点击「登录/注册」
  → POST /api/auth/login {email, password?}
  → Prisma: User.upsert (email 唯一约束)
  → JWT 签发 → Cookie 注入
  → 重定向 /dashboard

控制台加载:
  → GET /api/auth/session → 获取用户信息
  → GET /api/projects → 获取项目列表
  → GET /api/keys → 获取 API Key 列表
  → 前端渲染 Dashboard

AI 对话:
  → POST /api/ai/chat {message: "..."}
  → Dify /v1/chat-messages → DeepSeek → 流式返回

套餐升级:
  → POST /api/upgrade {plan: "pro"}
  → Prisma: User.update plan
  → 前端对接 LemonSqueezy 支付链接
```

**技术决策:**
- 认证选 jose 而非 Auth.js: Auth.js v5 beta 与 Next.js 16 不兼容（已实测验证）。jose 库直接操作 JWT，轻量且稳定。
- 演示模式无需密码: 一人公司 MVP 验证阶段，降低用户注册摩擦。生产环境启用密码验证只需在 login route 中增加 bcrypt 比对。
- Cookie 而非 Bearer Token: HttpOnly Cookie 天然防 XSS，SameSite=Lax 防 CSRF，无需前端手动管理 token。

---

### 4.2 场景二：AI 内容创作

**目标用户:** 内容创作者（公众号/小红书/知乎），用 AI 辅助选题、写作、发布。

**页面覆盖:**
- `/dashboard/content` — AI 写作工坊
- `/dashboard/content/library` — 内容库
- `/dashboard/content/products` — 数字产品变现

**写作工作流（Dify 编排）:**

```
用户输入: 主题 + 平台 + 风格
  ↓
Dify Workflow:
  ① 用户意图识别 → 确定内容类型
  ② 知识检索 → 从知识库中提取相关资料
  ③ 大纲生成 → LLM 生成结构化大纲
  ④ 内容撰写 → 按大纲逐段生成
  ⑤ 风格适配 → 小红书/公众号/Twitter 风格转换
  ⑥ 质量检查 → SEO 检查、敏感词过滤
  ↓
返回: 格式化内容 → 前端展示 → 用户可编辑/复制

定时发布（n8n 接管):
  n8n Cron: 每天 20:00 检查待发布队列
  → 调用各平台 API / 模拟发布
  → 记录发布状态 → 通知用户
```

**知识库管理:**

Dify 知识库是这个场景的核心基础设施：

```
知识库结构:
  · 行业资料库: PDF/网页/笔记
  · 个人素材库: 金句、案例、数据
  · 风格模板库: 各平台写作模板
  · 竞品分析库: 同类账号内容分析

RAG 流程:
  用户输入主题 → 向量检索(Weaviate) → Top-K 文档
  → 重排序 → 注入 LLM Prompt → 生成内容
```

---

### 4.3 场景三：自动化运营

**目标用户:** 一个人管理多个业务线，用 n8n 替代运营团队。

**自动化场景清单:**

| 自动化流程 | 触发方式 | 涉及系统 |
|-----------|---------|---------|
| 用户注册欢迎 | Webhook (SaaS → n8n) | 邮件 + 飞书 |
| 每日数据日报 | Cron: 每天 09:00 | Dify API → 飞书 |
| 竞品监控 | Cron: 每 6h | RSS → Dify 摘要 → 飞书 |
| 账单提醒 | Cron: 每月 1 日 | LemonSqueezy API |
| 内容自动发布 | Cron: 按排期 | 各平台 API |
| 异常告警 | Webhook (SaaS → n8n) | API 报错 / 支付失败 |

**n8n 工作流模板: 「用户注册自动欢迎」**

```
Trigger: Webhook (POST from Next.js)
  ↓
Node 1: 验证 Webhook 签名
  ↓
Node 2: 获取用户详情 (HTTP Request → Next.js API)
  ↓
Node 3: 发送欢迎邮件 (SMTP / Resend API)
  ↓
Node 4: 飞书通知 (飞书 Bot API)
  ↓
Node 5: Notion 新建用户记录 (Notion API)
```

---

### 4.4 场景四：模型训练与优化

**目标:** 将通用大模型的成本降低 10 倍，垂直场景效果提升 2 倍。

**训练流水线架构:**

```
┌─────────────────────────────────────────────────────────┐
│                    数据飞轮 (Data Flywheel)               │
│                                                         │
│  ① 数据采集层                                            │
│  · Dify 对话日志 → PostgreSQL                            │
│  · 用户反馈（👍👎）→ 标注数据                            │
│  · 人工标注平台（内置标注界面）                            │
│                                                         │
│  ② 数据处理层                                            │
│  · 格式标准化（Alpaca / ShareGPT 格式）                   │
│  · 质量过滤（去重、去噪、长度截断）                        │
│  · 数据增强（LLM 自生成扩充）                             │
│                                                         │
│  ③ 训练执行层                                            │
│  · LoRA/QLoRA 微调 (axolotl / LLaMA-Factory)             │
│  · 单卡 RTX 4090 可训练 7B-13B 模型                      │
│  · 云端 GPU: AutoDL / 矩池云 (国内可用)                   │
│                                                         │
│  ④ 模型管理层                                            │
│  · 模型注册表（版本、参数、评估分数）                       │
│  · HuggingFace / ModelScope 托管                         │
│  · 自动部署到推理网关                                     │
│                                                         │
│  ⑤ 推理服务层                                            │
│  · vLLM (高吞吐) / Ollama (本地简易)                      │
│  · Dify 自定义模型提供商接入                              │
│  · A/B 测试框架（对比基线和微调模型）                      │
│                                                         │
│  ⑥ 评估反馈层                                            │
│  · 自动化 Benchmark (MMLU, C-Eval 等)                    │
│  · GPT-as-Judge 评估                                     │
│  · 人工评测工作流                                         │
│  · 评估结果 → 触发下一轮数据采集                          │
└─────────────────────────────────────────────────────────┘
```

**成本对比:**

| 方案 | 每月成本 (10万次调用) | 延迟 | 效果 |
|------|---------------------|------|------|
| 直接调 DeepSeek API | ¥1,400 | 1-3s | 通用 |
| DeepSeek + Dify RAG | ¥1,400 | 1-3s | 较好 |
| LoRA 微调 7B 本地推理 | ¥200 (电费) | 0.5s | 垂直场景最优 |
| QLoRA 微调 13B 云端 | ¥400 | 1s | 综合最优 |

**一人公司实操路径:**

```
第 1 周: 用 DeepSeek API 跑通业务，积累 500+ 对话数据
第 2 周: 用 Dify 日志导出 + LLM 自标注，产出 1000 条训练数据
第 3 周: LLaMA-Factory 一键 LoRA 微调，单卡 4090 2 小时
第 4 周: vLLM 部署微调模型 → Dify 添加自定义模型 → 上线 A/B 测试
```

---

### 4.5 场景五：多 Agent 协作

**目标:** 用多个专业 Agent 协作完成单个 Agent 无法完成的复杂任务。

**多 Agent 架构:**

```
┌──────────────────────────────────────────────────────────┐
│                 Agent 编排层 (Orchestration)              │
│                                                          │
│   Orchestrator（调度 Agent）                              │
│   · 接收用户复杂任务                                      │
│   · 任务分解 → 分配 → 汇总                                │
│   · 质量检查 → 要求重做 → 最终输出                         │
│                                                          │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐│
│   │Researcher│  │  Writer  │  │ Reviewer │  │  Coder   ││
│   │研究员    │  │  写手    │  │  审核员  │  │  程序员  ││
│   ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤│
│   │搜索工具  │  │内容生成  │  │事实核对  │  │代码生成  ││
│   │网页抓取  │  │风格适配  │  │逻辑检查  │  │执行沙箱  ││
│   │数据整理  │  │格式排版  │  │质量打分  │  │测试运行  ││
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘│
│                                                          │
│   协作模式:                                               │
│   · Sequential: 研究 → 写作 → 审核 → 输出（流水线）       │
│   · Debate: 两个 Agent 辩论，达成共识（高质量）            │
│   · Parallel: 多个 Agent 并行处理不同子任务（快速）        │
│   · Hierarchical: 总 Agent 拆任务 → 子 Agent 执行（灵活）  │
│                                                          │
│   共享上下文:                                             │
│   · Shared Memory (Redis) — Agent 间消息传递              │
│   · Task Board — 任务状态追踪                             │
│   · Knowledge Base — 共享知识库                           │
└──────────────────────────────────────────────────────────┘
```

**实现技术选型:**

| 方案 | 适用场景 | 复杂度 | 推荐度 |
|------|---------|--------|--------|
| Dify Workflow (多 LLM 节点) | 简单串行多 Agent | 低 | ⭐⭐⭐ |
| LangGraph (Python) | 复杂有状态编排 | 中 | ⭐⭐⭐⭐ |
| CrewAI | 角色扮演多 Agent | 低-中 | ⭐⭐⭐ |
| 自研 (基于 Dify Tool API) | 完全定制 | 高 | ⭐⭐ |

**渐进式引入策略:**

```
阶段 1: Dify 单 Agent + 知识库（现在）
  适合: 80% 的一人公司 AI 需求

阶段 2: Dify Workflow 串联多个 LLM 节点
  适合: "先研究再写作" 的串行任务
  示例: 研究节点 → 写作节点 → 审核节点

阶段 3: LangGraph 做复杂编排
  适合: 需要条件分支、循环、状态持久化的多 Agent 场景
  示例: 竞品分析 Agent 团队 (4 个 Agent 并行研究 → 汇总 → 交叉验证)

阶段 4: LangGraph Agent 作为 Dify Tool
  适合: 在 Dify 应用中调用外部 LangGraph 编排的多 Agent 系统
  接口: Dify Custom Tool → HTTP → LangGraph Server → 返回结果
```

---

### 4.6 场景六：公司治理

**目标:** 一人公司也需要"操作系统"——决策记录、目标管理、财务追踪。

**模块设计:**

```
┌──────────────────────────────────────────────────────────┐
│                  公司治理 (Governance)                     │
│                                                          │
│  📋 决策日志 (Decision Log)                               │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 日期 | 决策 | 依据 | 预期结果 | 实际结果 | 复盘结论 │  │
│  │ 7/15 | 定价从 ¥99→¥199 | 竞品分析 | +50%收入 | ... │  │
│  │ 7/22 | 放弃小红书渠道 | ROI<1 | 释放20h/周 | ...   │  │
│  └────────────────────────────────────────────────────┘  │
│  价值: 避免重复决策，积累决策数据库，AI 可辅助复盘         │
│                                                          │
│  🎯 OKR 管理                                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ O: 达到 $1K MRR                                     │  │
│  │  ├─ KR1: 付费用户 50 人 (进度: 12/50 24%)           │  │
│  │  ├─ KR2: 产品 NPS > 60 (进度: 48/60 80%)            │  │
│  │  └─ KR3: Churn < 5% (进度: 3.2%/5% 64%)             │  │
│  └────────────────────────────────────────────────────┘  │
│  AI 辅助: 自动分析 OKR 进展，标记风险项，建议调整         │
│                                                          │
│  💰 财务看板                                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ MRR: ¥8,400  │  ARR: ¥100,800                      │  │
│  │ 月度成本: ¥2,300 (API ¥800 + 服务器 ¥500 + ...)    │  │
│  │ 月度利润: ¥6,100  │  Runway: 18 个月                │  │
│  │                                                     │  │
│  │ 收入结构: SaaS ¥6,000 | 咨询 ¥2,000 | 内容 ¥400    │  │
│  │ 成本结构:                                                  │  │
│  └────────────────────────────────────────────────────┘  │
│  数据源: LemonSqueezy API + 手动录入 + 银行 CSV 导入     │
│                                                          │
│  📚 知识库 (Wiki)                                         │
│  · 业务流程 SOP（标准化操作手册）                          │
│  · 技术架构文档                                          │
│  · FAQ / 客户常见问题                                    │
│  · 供应商/合作方信息                                     │
│                                                          │
│  📄 法务合规                                             │
│  · 隐私政策 / 用户协议模板                               │
│  · 合同管理（客户/供应商/合作）                           │
│  · 知识产权记录（商标/专利/著作权）                       │
└──────────────────────────────────────────────────────────┘
```

---

## 五、技术选型决策录

### 5.1 为什么是 Dify 而非 LangChain/LangGraph

这是一个"先有工厂还是先有机床"的问题。

**决策逻辑:**

```
问题: 一人公司需要一个 AI 基础设施，应该选什么？

选项 A: LangChain + LangGraph（自建）
  优势: 完全自由、可定制
  代价: 
  · 需要自己搭 RAG 管道（向量数据库选型 + 嵌入模型 + 检索策略）
  · 需要自己管 prompt 版本和 A/B 测试
  · 需要自己写 Agent 框架（工具定义 + 解析 + 错误处理）
  · 需要自己写 API 发布 + 鉴权 + 限流 + 监控
  · 预估: 全职 2 周搭建，持续维护
  适合: 有 3+ 人团队、AI 是核心差异化的场景

选项 B: Dify（开源 AI 中台）
  优势: 
  · 可视化 RAG（上传文档 → 自动向量化 → 可调检索参数）
  · 内置 Agent 框架（ReAct, 工具调用, 推理循环）
  · 一键 API 发布（自带鉴权 + 限流 + 日志）
  · 非技术人员可以管理知识库和 prompt
  · 开源、自托管、数据不出服务器
  代价: 灵活性受限（不能自定义 Agent 循环逻辑）
  适合: 一人公司快速验证 AI 场景 ✅

结论: 先 Dify（跑通业务），再按需引入 LangGraph（复杂 Agent 场景）
```

**Dify 与 LangGraph 的互补关系:**

```
Dify 擅长:
  · RAG 应用（知识库问答）
  · 对话机器人（多轮对话 + 上下文管理）
  · Prompt 工程（变量模板 + 版本管理）
  · 可视化工作流（拖拽式 LLM 链条）

LangGraph 擅长:
  · 多 Agent 状态图（循环、分支、并行）
  · 人机协同（Human-in-the-loop）
  · 长期记忆（跨会话持久化状态）
  · 复杂推理（Tree-of-Thought, Self-Reflection）

集成方式:
  Dify Custom Tool → HTTP Request → LangGraph Server
  （在 Dify 应用中调用外部 LangGraph 编排的 Agent 系统）
```

### 5.2 为什么 Dify 不是 Agent 框架的全部

Dify 的 Agent 模式是**单 Agent + 工具调用**，适合"用户问→Agent 回答"的简单场景。但它不支持：

- 多个 Agent 同时工作、互相通信
- 复杂的有状态推理（循环中修改状态）
- Agent 之间的辩论/投票机制
- 人类在推理中途介入修改方向

这些场景需要 LangGraph / CrewAI 等专用框架。但 **80% 的一人公司 AI 需求，Dify 单 Agent 就够了**。

---

## 六、部署架构

### 6.1 当前部署（本地开发）

```
WSL2 Linux (Ubuntu 22.04)
│
├── Docker Compose (~/opc/stack/)
│   ├── dify-compose.yml
│   │   ├── dify-nginx      :3002 ← 用户入口
│   │   ├── dify-web        :3000 (内部)
│   │   ├── dify-api        :5001 (内部) → :5002
│   │   ├── dify-worker     :5001 (内部)
│   │   ├── dify-plugin-daemon  (模型提供商)
│   │   ├── dify-pg         :5432 (内部) → :5435
│   │   ├── dify-redis      :6379 (内部) → :6381
│   │   └── dify-weaviate   (向量数据库)
│   │
│   └── docker-compose.yml
│       ├── n8n             :5678
│       └── n8n-pg          :5432 (内部) → :5433
│
├── Next.js (直接运行)
│   └── :3100 (Turbopack dev server)
│
└── 数据目录
    ├── ~/opc/app/          (Next.js 源码)
    └── Docker volumes       (持久化数据)
```

### 6.2 生产部署路线

```
开发环境 (WSL)          生产环境 (Vercel + 云服务)
─────────────────      ─────────────────────────
Next.js :3100     →    Vercel (免费套餐: 100GB 带宽/月)
PostgreSQL :5435  →    Supabase (免费: 500MB DB)
Dify :3002        →    云服务器 (4C8G, ¥200/月) 或 Dify Cloud
n8n :5678         →    云服务器同上，或 n8n Cloud
Redis :6381       →    Upstash (免费: 256MB)
```

---

## 七、路线图

```
Q3 2026 (当前)          Q4 2026               Q1 2027
─────────────────────   ──────────────────    ──────────────────
✅ 认证系统              📋 密码登录            📋 OAuth (GitHub/Google)
✅ AI 对话 (Dify+DS)    📋 流式 SSR 渲染       📋 Multi-Modal (图片/语音)
✅ 项目管理 CRUD         📋 文件上传/管理       📋 协作功能
✅ 定价/套餐             📋 LemonSqueezy 接入   📋 自动税务计算
✅ Chrome 插件           📋 插件增强 (剪藏AI)   📋 Firefox 支持
📋 模型训练 Pipeline     📋 LoRA 微调实战       📋 自托管模型推理
📋 多 Agent 编排          📋 LangGraph 集成      📋 Agent 市场
📋 公司治理模块           ✅ OKR + 决策日志      📋 AI 财务分析
📋 内容创作 Workflow     📋 多平台自动发布      📋 视频脚本生成
📋 自动化模板库           📋 20+ 通用模板        📋 社区模板市场
```

---

## 八、附录：关键技术细节

### A. JWT 认证 vs Session

| | JWT (jose) | 传统 Session |
|------|-----------|-------------|
| 存储位置 | 客户端 Cookie | 服务端内存/Redis |
| 扩展性 | 无状态，天然支持多实例 | 需要 Redis 共享 |
| 安全性 | HttpOnly Cookie 防 XSS | 相同 |
| 吊销 | 无法主动吊销（需黑名单） | 直接删除 |
| OPC 选择 | ✅ 一人公司无需多实例，但 JWT 简单 | ❌ |

### B. Prisma 7 配置要点

```typescript
// prisma.config.ts (Prisma 7 新增)
// datasource URL 从这里读，不在 schema.prisma 里
export default {
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
};
```

Prisma 7 要求使用 `@prisma/adapter-pg` + `pg.Pool`：
```typescript
// src/lib/prisma.ts
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });
```

### C. Dify 关键配置（避免之前踩过的坑）

```yaml
# dify-compose.yml 关键配置
# ⚠️ 必须清空这些值，否则浏览器 ERR_NAME_NOT_RESOLVED:
CONSOLE_API_URL: ""
APP_API_URL: ""

# ⚠️ 必须有 plugin-daemon 才能配置模型提供商:
# 镜像: langgenius/dify-plugin-daemon:0.4.1-local
```

---

> **文档维护者:** Hermes Agent (Nous Research)  
> **最后更新:** 2026-08-03  
> **配套演示:** http://127.0.0.1:3100  
> **Dify AI 平台:** http://127.0.0.1:3002
