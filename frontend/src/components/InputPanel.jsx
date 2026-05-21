/**
 * InputPanel - 用户输入面板
 * 
 * 职责：
 * 1. 提供自然语言输入框
 * 2. 展示示例提示词
 * 3. 触发生成流程
 */

import React from 'react';
import { Wand2, Loader2, Lightbulb } from 'lucide-react';

// 预设的示例提示词，帮助用户快速体验
const EXAMPLES = [
  '创建一个带图标的渐变按钮，hover时有放大效果，支持加载状态',
  '设计一个用户信息卡片，包含头像、姓名、职位和社交链接',
  '生成一个带搜索和筛选功能的表格组件，支持排序和分页',
  '创建一个模态对话框，带有动画效果和遮罩层，支持ESC关闭',
];

function InputPanel({ value, onChange, onSubmit, isLoading }) {
  /**
   * 处理表单提交
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !isLoading) {
      onSubmit(value.trim());
    }
  };

  /**
   * 使用示例提示词
   */
  const useExample = (example) => {
    onChange(example);
  };

  return (
    <div className="glass-card p-6 animate-slide-up">
      {/* 输入表单 */}
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          <div className="flex-1">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="描述你想要的组件，例如：创建一个带图标的渐变按钮..."
              className="ai-input w-full h-28 resize-none p-4 text-base"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !value.trim()}
            className="btn-primary flex items-center gap-2 self-start h-14 px-6"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                生成组件
              </>
            )}
          </button>
        </div>
      </form>

      {/* 示例提示词 */}
      <div className="mt-4">
        <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>试试这些示例：</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example, index) => (
            <button
              key={index}
              onClick={() => useExample(example)}
              className="px-3 py-1.5 text-xs rounded-lg bg-white/5 border border-white/10 
                         text-slate-400 hover:bg-white/10 hover:text-white hover:border-indigo-500/50
                         transition-all"
              disabled={isLoading}
            >
              {example.length > 25 ? example.substring(0, 25) + '...' : example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default InputPanel;
