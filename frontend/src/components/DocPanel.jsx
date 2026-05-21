/**
 * DocPanel - 文档展示面板
 * 
 * 职责：
 * 1. 渲染 Markdown 格式的文档
 * 2. 提供良好的阅读体验
 * 3. 支持文档内代码块的高亮
 */

import React from 'react';
import { FileText, BookOpen } from 'lucide-react';

function DocPanel({ docs }) {
  /**
   * 简单的 Markdown 渲染
   * 将 Markdown 转换为 HTML
   * 注意：这是简化版，实际项目建议使用 react-markdown
   */
  const renderMarkdown = (markdown) => {
    if (!markdown) return '';

    let html = markdown
      // 标题
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-white mb-4 mt-6">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold text-white mb-3 mt-5">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-medium text-white mb-2 mt-4">$1</h3>')
      // 粗体
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
      // 斜体
      .replace(/\*(.*?)\*/g, '<em class="text-slate-300">$1</em>')
      // 行内代码
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-sm">$1</code>')
      // 代码块
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="my-4 p-4 rounded-xl bg-[#1a1a2e] border border-white/10 overflow-x-auto"><code class="text-sm text-slate-300">$2</code></pre>')
      // 表格
      .replace(/\|(.+)\|/g, (match) => {
        const cells = match.split('|').filter(c => c.trim());
        return '<tr>' + cells.map(c => `<td class="px-4 py-2 border border-white/10 text-slate-300">${c.trim()}</td>`).join('') + '</tr>';
      })
      // 列表
      .replace(/^\- (.*$)/gim, '<li class="ml-4 text-slate-300 mb-1">• $1</li>')
      // 段落
      .replace(/^(?!<[hl]|<li|<pre|<tr)(.+)$/gim, '<p class="text-slate-400 mb-3 leading-relaxed">$1</p>')
      // 换行
      .replace(/\n/g, '');

    return html;
  };

  if (!docs) {
    return (
      <div className="text-center py-16 text-slate-500">
        <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>暂无文档内容</p>
      </div>
    );
  }

  return (
    <div>
      {/* 工具栏 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          组件使用文档
        </h3>
      </div>

      {/* 文档内容 */}
      <div 
        className="prose prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(docs) }}
      />

      {/* 文档提示 */}
      <div className="mt-8 p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
        <p className="text-sm text-indigo-300 flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          此文档由 <strong>DocAgent</strong> 根据组件代码自动生成
        </p>
      </div>
    </div>
  );
}

export default DocPanel;
