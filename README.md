# AI Component Studio

> 用自然语言描述需求，AI 自动生成可用的前端组件代码

## 它能做什么

输入一句需求描述，系统调度 4 个 AI Agent 接力完成：

1. **需求分析** — 解析你的自然语言，提取组件类型、样式、状态
2. **代码生成** — 生成 React + Tailwind CSS 组件代码
3. **文档生成** — 自动编写组件使用文档（Props 说明、示例代码）
4. **质量审查** — 审查代码质量并给出改进建议（评分 + 优化方案）

生成结果自动保存到本地，包含 `.jsx` 代码、`.md` 文档和可独立打开的预览页面。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18 + Vite + Tailwind CSS |
| 后端 | Node.js + Express |
| AI | 支持智谱、通义千问、硅基流动、DeepSeek 等（OpenAI 兼容接口均可接入） |

## 快速开始

### 1. 安装依赖

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. 配置 AI API

复制 `backend/.env.example` 为 `backend/.env`，选择你的 AI 提供商：

```env
# 智谱 AI（免费模型 glm-4-flash）
AI_PROVIDER=zhipu
ZHIPU_API_KEY=你的Key
ZHIPU_MODEL=glm-4-flash

# 或者用自定义 API（硅基流动、DeepSeek 等）
# AI_PROVIDER=custom
# AI_API_URL=https://api.siliconflow.cn/v1/chat/completions
# AI_API_KEY=你的Key
# AI_MODEL=Qwen/Qwen2.5-7B-Instruct
```

不配置 API Key 也能运行 — 系统会自动使用模拟数据演示完整流程。

### 3. 启动

```bash
# 终端 1 — 启动后端
cd backend && npm start

# 终端 2 — 启动前端
cd frontend && npm run dev
```

浏览器访问 `http://localhost:5173`，输入需求即可生成组件。

## 项目结构

```
ai-component-studio/
├── backend/
│   ├── server.js              # Express 服务入口
│   ├── agents/                # 4 个 Agent 引擎
│   ├── services/              # AI 调用 & 输出保存
│   └── routes/                # API 路由
├── frontend/
│   └── src/components/        # 页面面板组件
└── DESIGN.md                  # 设计文档
```

## 多 Agent 流程

```
用户输入 → RequirementAgent → CodeAgent → DocAgent → ReviewAgent → 输出文件
             需求分析          代码生成      文档生成      质量审查
```

## AI 提供商支持

支持任意 OpenAI 兼容 API，只需在 `.env` 中切换：

| 提供商 | 配置方式 |
|---|---|
| 智谱 AI | `AI_PROVIDER=zhipu` |
| 通义千问 | `AI_PROVIDER=qwen` |
| 硅基流动 | `AI_PROVIDER=custom` + 填写 URL/Key |
| DeepSeek | `AI_PROVIDER=custom` + 填写 URL/Key |
| 其他 | `AI_PROVIDER=custom`（OpenAI 兼容格式即可） |

---

Built with AI-driven development workflow
