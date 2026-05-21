/**
 * CodePanel - 代码展示面板
 * 
 * 职责：
 * 1. 高亮显示生成的代码
 * 2. 提供一键复制功能
 * 3. 显示审查评分和建议
 */

import React, { useState } from 'react';
import { Copy, Check, Code2, AlertTriangle, Info } from 'lucide-react';

function CodePanel({ code, review }) {
  const [copied, setCopied] = useState(false);

  /**
   * 复制代码到剪贴板
   */
  const handleCopy = async () => {
    if (!code) return;
    
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  /**
   * 简单的语法高亮（为演示目的）
   * 实际项目中可使用 Prism.js 或 highlight.js
   */
  const highlightCode = (code) => {
    if (!code) return '';
    
    return code
      // 字符串
      .replace(/('.*?')/g, '<span style="color: #a5d6ff">$1</span>')
      .replace(/(".*?")/g, '<span style="color: #a5d6ff">$1</span>')
      // 注释
      .replace(/(\/\/.*)/g, '<span style="color: #8b949e">$1</span>')
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color: #8b949e">$1</span>')
      // 关键字
      .replace(/\b(import|export|default|function|return|const|let|var|if|else|try|catch|from|class|extends|new|this|async|await)\b/g, 
        '<span style="color: #ff7b72">$1</span>')
      // JSX标签
      .replace(/(&lt;[\w]+)/g, '<span style="color: #7ee787">$1</span>')
      .replace(/(&lt;\/[\w]+&gt;)/g, '<span style="color: #7ee787">$1</span>')
      // 属性
      .replace(/\b(className|onClick|onChange|disabled|loading|icon|aria-[\w]+)\b/g, 
        '<span style="color: #79c0ff">$1</span>');
  };

  if (!code) {
    return (
      <div className="text-center py-16 text-slate-500">
        <Code2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>暂无代码内容</p>
      </div>
    );
  }

  // 转义HTML以便安全显示
  const escapedCode = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return (
    <div>
      {/* 工具栏 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-400" />
          生成的组件代码
        </h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 
                     text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              复制代码
            </>
          )}
        </button>
      </div>

      {/* 代码显示 */}
      <div className="relative">
        <pre className="text-sm">
          <code 
            dangerouslySetInnerHTML={{ 
              __html: highlightCode(escapedCode) 
            }} 
          />
        </pre>
      </div>

      {/* 代码统计 */}
      <div className="mt-4 flex gap-4 text-xs text-slate-500">
        <span>{code.split('\n').length} 行</span>
        <span>{code.length} 字符</span>
        <span>React + Tailwind CSS</span>
      </div>

      {/* 代码问题提示 */}
      {review?.issues && review.issues.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            代码改进建议
          </h4>
          <div className="space-y-2">
            {review.issues.map((issue, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg text-sm ${
                  issue.level === 'error' 
                    ? 'bg-red-500/10 border border-red-500/20 text-red-300' 
                    : issue.level === 'warning'
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
                    : 'bg-blue-500/10 border border-blue-500/20 text-blue-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">{issue.message}</p>
                    <p className="text-xs opacity-80 mt-1">
                      💡 {issue.suggestion}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CodePanel;
