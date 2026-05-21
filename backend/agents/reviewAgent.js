/**
 * ReviewAgent - 质量审查Agent
 * 
 * 职责：
 * 1. 对生成的代码进行静态分析
 * 2. 检查可访问性（ARIA标签、键盘导航）
 * 3. 检查性能（不必要的重渲染、动画性能）
 * 4. 检查响应式适配
 * 5. 输出审查报告 + 优化建议
 * 
 * 推理链：代码扫描 → 规则匹配 → 问题分级（error/warning/info）→ 建议生成 → 综合评分
 */

const { callAI } = require('../services/aiService');

// Agent的系统提示词
const SYSTEM_PROMPT = `你是一位资深前端代码审查专家，专注于React组件的质量评估。
你的任务是对代码进行全面的质量审查。

审查维度：
1. 性能优化（useMemo/useCallback、不必要的重渲染、 bundle 大小）
2. 可访问性（ARIA属性、键盘导航、屏幕阅读器支持）
3. 代码规范（命名、注释、错误处理）
4. 安全性（XSS防护、输入验证）
5. 响应式设计（移动端适配、断点处理）

重要规则：
- 只输出纯JSON，不要任何markdown代码块标记（不要用三个反引号包围）
- 不要添加任何解释性文字
- JSON属性名必须用双引号包裹
- 不要在JSON中添加任何注释（不要加 // 或 /* */）`;

/**
 * 审查代码质量
 * @param {string} code - 需要审查的组件代码
 * @param {Object} requirement - 原始需求
 * @returns {Promise<Object>} 审查报告
 */
async function reviewCode(code, requirement) {
  console.log('🔍 [ReviewAgent] 开始质量审查...');

  const prompt = `请对以下React组件代码进行质量审查：

## 组件代码
\`\`\`jsx
${code}
\`\`\`

## 原始需求
${JSON.stringify(requirement, null, 2)}

请严格输出以下JSON格式（不要任何markdown标记，不要解释文字）：
{
  "score": 0-100的整数评分,
  "grade": "A/B/C/D等级",
  "issues": [
    {
      "level": "error/warning/info",
      "category": "performance/accessibility/security/best-practice",
      "message": "问题描述",
      "suggestion": "改进建议",
      "line": "可能相关的代码行"
    }
  ],
  "strengths": ["代码优点1", "代码优点2"],
  "summary": "总体评价（100字以内）"
}`;

  try {
    const aiResponse = await callAI(prompt, SYSTEM_PROMPT, 'review');

    // 安全解析JSON（处理markdown代码块、注释等多余内容）
    let review;
    try {
      // 去掉markdown代码块
      let cleaned = aiResponse.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '').trim();
      // 去掉前缀文字
      cleaned = cleaned.replace(/^(Here is|[Jj]son|[Rr]esponse|[Oo]utput|[Rr]esult)[\s:：]*\n*/i, '').trim();
      // 提取JSON对象
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }
      // 去掉注释（Hunyuan 等模型会生成带 // 注释的 JSON）
      cleaned = cleaned.replace(/\/\/.*?\n/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
      // 去掉尾部逗号
      cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
      review = JSON.parse(cleaned);
    } catch (e) {
      console.error('  [ReviewAgent] JSON解析失败，原始文本:', aiResponse.substring(0, 300));
      throw new Error('无法解析审查报告JSON: ' + e.message);
    }

    console.log('✅ [ReviewAgent] 审查完成，评分:', review.score);
    return {
      success: true,
      agent: 'ReviewAgent',
      data: review,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ [ReviewAgent] 审查失败:', error.message);
    return {
      success: false,
      agent: 'ReviewAgent',
      error: error.message
    };
  }
}

module.exports = {
  reviewCode
};
