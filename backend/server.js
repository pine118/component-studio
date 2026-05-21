/**
 * AI Component Studio - 后端主服务
 * 
 * 职责：
 * 1. 启动 Express HTTP 服务器
 * 2. 配置跨域和中间件
 * 3. 挂载 API 路由
 * 4. 提供健康检查端点
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// 导入API路由
const apiRoutes = require('./routes/api');

// 创建 Express 应用实例
const app = express();
const PORT = process.env.PORT || 3001;

// ===== 中间件配置 =====

// 启用跨域支持
app.use(cors());

// 解析 JSON 请求体
app.use(express.json());

// 解析 URL 编码的请求体
app.use(express.urlencoded({ extended: true }));

// 托管输出目录，使其可通过浏览器直接访问
// 生成的预览页可通过 http://localhost:3001/api/output/output_xxx/preview.html 访问
app.use('/api/output', express.static(path.join(__dirname, 'output')));

// ===== 路由挂载 =====

// 所有 /api/* 请求交给 api.js 处理
app.use('/api', apiRoutes);

// 根路径健康检查
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Component Studio Backend',
    version: '1.0.0',
    agents: ['RequirementAgent', 'CodeAgent', 'DocAgent', 'ReviewAgent'],
    timestamp: new Date().toISOString()
  });
});

// 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : '服务暂时不可用'
  });
});

// ===== 启动服务器 =====
app.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║     🤖 AI Component Studio 后端服务已启动              ║');
  console.log('║                                                       ║');
  console.log(`║     服务地址: http://localhost:${PORT}                 ║`);
  console.log('║     API前缀:  /api                                    ║');
  console.log('║     多Agent引擎: 已就绪                                ║');
  console.log('╚═══════════════════════════════════════════════════════╝');
});
