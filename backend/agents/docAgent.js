/**
 * DocAgent - 文档生成Agent
 * 
 * 职责：
 * 1. 分析生成的组件代码
 * 2. 自动提取 Props 定义和类型
 * 3. 生成使用示例代码
 * 4. 输出 Markdown 格式文档
 * 
 * 推理链：代码AST解析 → Props提取 → 类型推断 → 示例生成 → 格式整理
 */

const { callAI } = require('../services/aiService');

// Agent的系统提示词
const SYSTEM_PROMPT = `你是一位技术文档工程师，擅长编写前端组件文档。
你的任务是根据React组件代码生成清晰、完整的Markdown文档。

文档要求：
1. 包含组件概述（用途、特性）
2. 列出所有Props（名称、类型、默认值、说明）
3. 提供至少3个使用示例（基础用法、高级用法、常见场景）
4. 说明可访问性特性
5. 使用中文编写文档

重要规则：
- 不要包裹在 markdown 代码块中
- 不要添加任何解释性文字，直接输出文档内容
- 纯 Markdown 格式`;

/**
 * 生成组件文档
 * @param {string} code - CodeAgent生成的组件代码
 * @param {Object} requirement - 结构化需求
 * @returns {Promise<Object>} 生成的文档和元信息
 */
async function generateDocs(code, requirement) {
  console.log('📚 [DocAgent] 开始生成文档...');

  const prompt = `请为以下React组件生成使用文档：

## 组件代码
\`\`\`jsx
${code}
\`\`\`

## 原始需求
${JSON.stringify(requirement, null, 2)}

请生成包含以下内容的 Markdown 文档：
1. 组件概述
2. Props 表格（所有属性）
3. 3个以上的使用示例
4. 注意事项
5. 可访问性说明`;

  try {
    const docs = await callAI(prompt, SYSTEM_PROMPT, 'doc');

    console.log('✅ [DocAgent] 文档生成完成');
    return {
      success: true,
      agent: 'DocAgent',
      data: {
        markdown: docs,
        format: 'markdown'
      },
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ [DocAgent] 文档生成失败:', error.message);
    return {
      success: false,
      agent: 'DocAgent',
      error: error.message
    };
  }
}

module.exports = {
  generateDocs
};
