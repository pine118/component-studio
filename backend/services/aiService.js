/**
 * AI Service - AI大模型API调用封装
 *
 * 支持通过 .env 文件自由切换 AI 提供商和模型，无需修改代码。
 *
 * 支持的提供商：
 *   zhipu  - 智谱AI
 *   qwen   - 通义千问
 *   custom - 任意 OpenAI 兼容 API（硅基流动、DeepSeek、OpenAI 等）
 *
 * 配置方式：在 backend/.env 中设置 AI_PROVIDER 和对应的 API Key/Model
 */

const axios = require('axios');

// ===== 提供商配置 =====

function getProviderConfig() {
  const provider = (process.env.AI_PROVIDER || '').toLowerCase();

  if (provider === 'zhipu') {
    return {
      name: '智谱AI',
      type: 'zhipu',
      apiUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
      apiKey: process.env.ZHIPU_API_KEY,
      model: process.env.ZHIPU_MODEL || 'glm-4-flash',
    };
  }

  if (provider === 'qwen') {
    return {
      name: '通义千问',
      type: 'qwen',
      apiUrl: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      apiKey: process.env.QWEN_API_KEY,
      model: process.env.QWEN_MODEL || 'qwen-turbo',
    };
  }

  if (provider === 'custom') {
    return {
      name: '自定义API',
      type: 'custom',
      apiUrl: process.env.AI_API_URL,
      apiKey: process.env.AI_API_KEY,
      model: process.env.AI_MODEL,
    };
  }

  return null;
}

// ===== 核心API调用方法 =====

/**
 * 调用AI大模型生成内容
 * @param {string} prompt - 用户提示词
 * @param {string} systemPrompt - 系统提示词（定义AI角色和行为）
 * @param {string} mockType - 模拟数据类型（requirement/code/doc/review）
 * @returns {Promise<string>} AI生成的文本
 */
async function callAI(prompt, systemPrompt = '', mockType = '') {
  const config = getProviderConfig();

  // 没有配置提供商 或 没有填 API Key → 模拟模式
  if (!config || !config.apiKey || config.apiKey.includes('your_')) {
    console.log('⚠️ 未配置有效的 AI API，使用模拟模式...');
    console.log('   请在 backend/.env 中设置 AI_PROVIDER 和对应的 API Key');
    return generateMockResponse(prompt, mockType);
  }

  console.log(`🤖 使用 ${config.name} | 模型: ${config.model}`);

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  try {
    let response;

    if (config.type === 'qwen') {
      // 通义千问：请求和响应格式与其他不同
      response = await axios.post(
        config.apiUrl,
        {
          model: config.model,
          input: { messages },
          parameters: { temperature: 0.7, max_tokens: 4096 },
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );
      return response.data.output.text;

    } else {
      // 智谱、硅基流动、DeepSeek、OpenAI 等都使用 OpenAI 兼容格式
      response = await axios.post(
        config.apiUrl,
        {
          model: config.model,
          messages,
          temperature: 0.7,
          max_tokens: 4096,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );
      return response.data.choices[0].message.content;
    }

  } catch (error) {
    console.error(`❌ ${config.name} API 调用失败:`, error.message);
    if (error.response) {
      console.error('   状态码:', error.response.status);
      console.error('   响应:', JSON.stringify(error.response.data).substring(0, 200));
    }
    console.log('🔄 降级到模拟模式...');
    return generateMockResponse(prompt, mockType);
  }
}

// ===== 模拟数据生成（演示模式） =====

function generateMockResponse(prompt, mockType = '') {
  const type = mockType.toLowerCase();

  if (type === 'requirement') {
    return JSON.stringify({
      type: 'button',
      features: ['icon', 'gradient', 'hover-animation', 'loading-state', 'disabled-state'],
      style: {
        gradient: true,
        animation: 'scale',
        colors: ['#6366f1', '#8b5cf6'],
        size: 'medium',
      },
      states: ['default', 'hover', 'loading', 'disabled'],
      accessibility: ['aria-label', 'keyboard-focus'],
      note: '检测到用户需要加载状态，建议添加 aria-busy 属性',
    }, null, 2);
  }

  if (type === 'code') {
    return `import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * SmartButton 智能按钮组件
 */
export default function SmartButton({
  children,
  icon: Icon,
  loading = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      className={\`
        relative inline-flex items-center justify-center
        px-6 py-3 rounded-xl font-semibold text-white
        bg-gradient-to-r from-indigo-500 to-purple-500
        transition-all duration-300 ease-out
        \${isHovered && !disabled && !loading ? 'scale-105 shadow-lg' : 'scale-100'}
        \${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'}
        \${className}
      \`}
      disabled={disabled || loading}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      aria-busy={loading}
      aria-label={loading ? '处理中' : children}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
      ) : Icon ? (
        <Icon className="w-5 h-5 mr-2" />
      ) : null}
      {loading ? '加载中...' : children}
    </button>
  );
}`;
  }

  if (type === 'doc') {
    return `# SmartButton 组件文档

## 概述
一个功能丰富的智能按钮组件，支持渐变背景、图标、加载状态和动画效果。

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| children | ReactNode | - | 按钮文本内容 |
| icon | Component | null | Lucide图标组件 |
| loading | boolean | false | 是否显示加载状态 |
| disabled | boolean | false | 是否禁用按钮 |
| onClick | function | - | 点击事件回调 |
| className | string | '' | 额外的CSS类名 |

## 使用示例

### 基础用法
\`\`\`jsx
<SmartButton onClick={() => alert('点击了！')}>
  点击我
</SmartButton>
\`\`\`

### 带图标
\`\`\`jsx
import { Send } from 'lucide-react';

<SmartButton icon={Send} onClick={handleSend}>
  发送消息
</SmartButton>
\`\`\`

## 可访问性
- 支持键盘导航（Tab键聚焦）
- 加载状态自动添加 aria-busy 属性
- 提供 aria-label 语义化描述`;
  }

  if (type === 'review') {
    return JSON.stringify({
      score: 92,
      issues: [
        {
          level: 'warning',
          category: 'performance',
          message: 'useState 用于 hover 状态可能导致不必要的重渲染',
          suggestion: '考虑使用 CSS :hover 伪类替代 JavaScript 状态管理',
        },
        {
          level: 'info',
          category: 'accessibility',
          message: '建议添加 role="button" 增强语义化',
          suggestion: '虽然 <button> 标签已具备默认语义，显式声明可增加兼容性',
        },
      ],
      summary: '代码整体质量良好，遵循了React最佳实践。建议在性能优化和类型安全方面进一步提升。',
    }, null, 2);
  }

  return 'AI处理完成，请查看生成结果。';
}

// ===== 导出 =====
module.exports = {
  callAI,
  getProviderConfig,
};
