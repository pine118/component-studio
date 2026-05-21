/**
 * CodeAgent - 代码生成Agent
 * 
 * 职责：
 * 1. 接收结构化需求JSON
 * 2. 选择合适的代码模板
 * 3. 生成 React + Tailwind CSS 组件代码
 * 4. 确保代码符合最佳实践
 * 
 * 推理链：需求解析 → 模板选择 → 代码生成 → 依赖分析 → 边界情况处理
 */

const { callAI } = require('../services/aiService');

// Agent的系统提示词
const SYSTEM_PROMPT = `你是一位资深前端工程师，精通React和Tailwind CSS。
你的任务是根据结构化需求生成高质量的React组件代码。

代码要求：
1. 使用函数组件 + Hooks
2. 使用 Tailwind CSS 进行样式（不要写自定义CSS）
3. 支持 TypeScript 风格注释（即使代码是JS）
4. 确保可访问性（ARIA属性、键盘导航）
5. 处理所有边界情况（loading、disabled、error等状态）
6. 代码要完整、可直接运行
7. 使用 lucide-react 图标库

输出格式：
- 只输出代码，不要任何解释文字
- 不要包裹在 jsx 代码块中
- 代码必须包含 export default
- 在代码顶部添加 JSDoc 注释说明组件用途和Props`;

/**
 * 生成组件代码
 * @param {Object} requirement - RequirementAgent输出的结构化需求
 * @returns {Promise<Object>} 生成的代码和元信息
 */
async function generateCode(requirement) {
  console.log('💻 [CodeAgent] 开始生成代码，组件类型:', requirement.type || 'unknown');

  const prompt = `请根据以下需求生成React组件代码：

需求描述：
${JSON.stringify(requirement, null, 2)}

要求：
1. 组件名称使用 PascalCase 命名
2. 使用 Tailwind CSS 所有样式
3. 处理 loading 状态时显示旋转图标（使用 lucide-react 的 Loader2）
4. disabled 状态时降低透明度并禁用交互
5. 添加适当的 hover 和 focus 效果
6. 确保代码可以直接复制使用

请只输出代码，不要解释。`;

  try {
    const code = await callAI(prompt, SYSTEM_PROMPT, 'code');

    // 清理代码（移除可能的markdown代码块标记）
    const cleanCode = code
      .replace(/```jsx?\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    console.log('✅ [CodeAgent] 代码生成完成，长度:', cleanCode.length);
    return {
      success: true,
      agent: 'CodeAgent',
      data: {
        code: cleanCode,
        language: 'jsx',
        framework: 'React',
        styling: 'Tailwind CSS'
      },
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ [CodeAgent] 代码生成失败:', error.message);
    return {
      success: false,
      agent: 'CodeAgent',
      error: error.message
    };
  }
}

module.exports = {
  generateCode
};
