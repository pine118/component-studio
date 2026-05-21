/**
 * RequirementAgent - 需求分析Agent
 *
 * 职责：
 * 1. 解析用户的自然语言描述
 * 2. 提取结构化需求（组件类型、特性、样式、状态）
 * 3. 检测潜在需求冲突
 * 4. 输出标准化的需求JSON
 */

const { callAI } = require('../services/aiService');

// Agent的系统提示词 - 定义Agent的角色和行为
const SYSTEM_PROMPT = `你是一位专业的前端需求分析师。你的任务是将用户的自然语言描述转化为结构化的组件需求。

你需要：
1. 识别组件类型（button/input/card/modal/badge/avatar/tabs 等）
2. 提取所有功能特性
3. 分析样式需求（颜色、尺寸、动效、布局）
4. 识别组件状态（default/hover/focus/disabled/loading/error 等）
5. 检查可访问性需求
6. 检测潜在的矛盾需求并标注

重要规则：
- 只输出纯JSON，不要任何markdown代码块标记（不要用三个反引号包围）
- 不要添加任何解释性文字
- JSON属性名必须用双引号包裹
- 不要在JSON中添加任何注释（不要加 // 或 /* */）`;

/**
 * 去掉 JSON 中的注释和尾部逗号
 * 某些 AI 模型（如 Hunyuan）会在 JSON 中生成 // 注释，导致解析失败
 */
function stripJSONComments(json) {
  let result = '';
  let inString = false;
  let escape = false;

  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    const next = json[i + 1] || '';

    if (escape) {
      result += ch;
      escape = false;
      continue;
    }

    if (ch === '\\' && inString) {
      result += ch;
      escape = true;
      continue;
    }

    if (ch === '"' && !inString) {
      inString = true;
      result += ch;
      continue;
    }

    if (ch === '"' && inString) {
      inString = false;
      result += ch;
      continue;
    }

    if (inString) {
      result += ch;
      continue;
    }

    // 不在字符串内，处理注释
    if (ch === '/' && next === '/') {
      while (i < json.length && json[i] !== '\n') i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < json.length && !(json[i] === '*' && json[i + 1] === '/')) i++;
      i += 1;
      continue;
    }

    // 去掉尾部逗号（,} 或 ,]）
    if (ch === ',' && (next === '}' || next === ']')) {
      continue;
    }

    result += ch;
  }

  result = result.replace(/,(\s*[}\]])/g, '$1');

  return result;
}

/**
 * 安全地解析AI返回的JSON
 * 多层容错：处理markdown代码块、多余文字、模型格式不一致等
 */
function safeParseJSON(text, context = '') {
  if (!text || typeof text !== 'string') {
    throw new Error('AI返回为空或不是字符串');
  }

  // 记录原始输出用于调试
  console.log('  [safeParseJSON] 原始响应前200字:', text.substring(0, 200).replace(/\n/g, '\\n'));

  // Step 1: 去掉markdown代码块标记 (```json ... ```)
  let cleaned = text.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '').trim();

  // Step 2: 去掉开头可能有的 "Here is the JSON:" 等前缀
  cleaned = cleaned.replace(/^(Here is|[Jj]son|[Rr]esponse|[Oo]utput|[Rr]esult)[\s:：]*\n*/i, '').trim();

  // Step 3: 尝试找到第一个 { 到最后一个 } 之间的内容
  let jsonText = cleaned;
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    jsonText = cleaned.substring(firstBrace, lastBrace + 1);
  }

  // Step 3.5: 去掉 JSON 中的注释（某些模型会生成带注释的 JSON）
  // - 去掉 // 单行注释（但要避开在字符串内的 //）
  // - 去掉 /* */ 多行注释
  // - 去掉尾部逗号（如 "key": "val", } 或 "key": "val", ]）
  jsonText = stripJSONComments(jsonText);

  // Step 4: 尝试解析
  try {
    return JSON.parse(jsonText);
  } catch (e) {
    console.log('  [safeParseJSON] 第一次解析失败:', e.message);

    // Step 5: 尝试用非贪婪匹配找最浅层JSON对象
    const match = jsonText.match(/\{[\s\S]*?\}/);
    if (match && match[0] !== jsonText) {
      try {
        return JSON.parse(match[0]);
      } catch (e2) {
        console.log('  [safeParseJSON] 非贪婪匹配也失败:', e2.message);
      }
    }

    // Step 6: 打印完整内容并抛出
    console.error('  [safeParseJSON] 最终解析失败，原始文本:\n', text);
    throw new Error(`${context}解析失败: ${e.message}`);
  }
}

/**
 * 分析用户需求
 * @param {string} userInput - 用户的自然语言描述
 * @returns {Promise<Object>} 结构化需求对象
 */
async function analyzeRequirement(userInput) {
  console.log('🔍 [RequirementAgent] 开始分析需求:', userInput);

  const prompt = `请分析以下前端组件需求，并输出纯JSON格式：

用户描述："${userInput}"

请严格输出以下JSON格式（不要任何markdown标记，不要解释文字）：
{
  "type": "组件类型",
  "features": ["特性1", "特性2"],
  "style": {
    "colors": ["主色", "辅助色"],
    "size": "尺寸",
    "animation": "动画类型",
    "layout": "布局方式"
  },
  "states": ["状态1", "状态2"],
  "accessibility": ["可访问性特性"],
  "conflicts": ["矛盾需求"],
  "suggestions": ["优化建议"]
}`;

  try {
    const aiResponse = await callAI(prompt, SYSTEM_PROMPT, 'requirement');

    // 使用安全的JSON解析
    const requirement = safeParseJSON(aiResponse, '需求分析');

    console.log('✅ [RequirementAgent] 需求分析完成:', requirement.type);
    return {
      success: true,
      agent: 'RequirementAgent',
      data: requirement,
      rawInput: userInput,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ [RequirementAgent] 分析失败:', error.message);
    return {
      success: false,
      agent: 'RequirementAgent',
      error: error.message,
      rawInput: userInput
    };
  }
}

module.exports = {
  analyzeRequirement
};
