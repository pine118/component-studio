/**
 * API 路由 - 后端核心API接口
 * 
 * 职责：
 * 1. 接收前端请求
 * 2. 编排多Agent协作流程
 * 3. 返回完整的生成结果
 */

const express = require('express');
const router = express.Router();

// 导入各Agent
const { analyzeRequirement } = require('../agents/requirementAgent');
const { generateCode } = require('../agents/codeAgent');
const { generateDocs } = require('../agents/docAgent');
const { reviewCode } = require('../agents/reviewAgent');

// 导入输出保存服务
const { saveResult } = require('../services/outputService');

// ===== 路由定义 =====

/**
 * POST /api/generate
 * 核心接口：接收用户输入，协调多Agent生成完整组件
 * 
 * 请求体：{ input: string }
 * 响应：{ success, data: { requirement, code, docs, review }, timeline }
 */
router.post('/generate', async (req, res) => {
  const { input } = req.body;

  if (!input || input.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: '请输入组件需求描述'
    });
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log('🚀 收到生成请求:', input.substring(0, 50) + '...');
  console.log('═══════════════════════════════════════════════════\n');

  const timeline = []; // 记录每个Agent的执行时间
  const startTime = Date.now();

  try {
    // ===== Step 1: 需求分析 =====
    const t1 = Date.now();
    const requirementResult = await analyzeRequirement(input);
    timeline.push({
      step: '需求分析',
      agent: 'RequirementAgent',
      status: requirementResult.success ? 'success' : 'failed',
      duration: Date.now() - t1
    });

    if (!requirementResult.success) {
      throw new Error('需求分析失败: ' + requirementResult.error);
    }

    // ===== Step 2: 代码生成 =====
    const t2 = Date.now();
    const codeResult = await generateCode(requirementResult.data);
    timeline.push({
      step: '代码生成',
      agent: 'CodeAgent',
      status: codeResult.success ? 'success' : 'failed',
      duration: Date.now() - t2
    });

    if (!codeResult.success) {
      throw new Error('代码生成失败: ' + codeResult.error);
    }

    // ===== Step 3: 文档生成（与代码生成并行不悖，但此处顺序执行确保数据完整） =====
    const t3 = Date.now();
    const docsResult = await generateDocs(codeResult.data.code, requirementResult.data);
    timeline.push({
      step: '文档生成',
      agent: 'DocAgent',
      status: docsResult.success ? 'success' : 'failed',
      duration: Date.now() - t3
    });

    // ===== Step 4: 质量审查 =====
    const t4 = Date.now();
    const reviewResult = await reviewCode(codeResult.data.code, requirementResult.data);
    timeline.push({
      step: '质量审查',
      agent: 'ReviewAgent',
      status: reviewResult.success ? 'success' : 'failed',
      duration: Date.now() - t4
    });

    // 计算总耗时
    const totalDuration = Date.now() - startTime;

    // 构建完整结果对象，用于保存
    const fullResult = {
      success: true,
      data: {
        requirement: requirementResult,
        code: codeResult,
        docs: docsResult,
        review: reviewResult
      },
      timeline,
      meta: {
        totalDuration,
        input,
        timestamp: new Date().toISOString()
      }
    };

    // 自动保存到本地文件
    const savedFiles = saveResult(fullResult);

    console.log('\n═══════════════════════════════════════════════════');
    console.log(`✅ 多Agent协作完成！总耗时: ${totalDuration}ms`);
    console.log('📁 结果已保存到:', savedFiles.dir);
    console.log('═══════════════════════════════════════════════════\n');

    // 返回完整结果，包含保存的文件信息
    res.json({
      ...fullResult,
      savedFiles
    });

  } catch (error) {
    console.error('❌ 生成流程出错:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      timeline
    });
  }
});

/**
 * GET /api/health
 * 健康检查接口
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Component Studio API',
    agents: {
      RequirementAgent: 'ready',
      CodeAgent: 'ready',
      DocAgent: 'ready',
      ReviewAgent: 'ready'
    },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
