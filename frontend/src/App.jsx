/**
 * App - 主应用组件
 * 
 * 职责：
 * 1. 管理应用全局状态（用户输入、生成结果、加载状态）
 * 2. 协调各子组件之间的数据流
 * 3. 渲染整体布局
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Zap, Bot, Code2, FileText, Shield } from 'lucide-react';

// 导入子组件
import InputPanel from './components/InputPanel';
import AgentFlow from './components/AgentFlow';
import PreviewPanel from './components/PreviewPanel';
import CodePanel from './components/CodePanel';
import DocPanel from './components/DocPanel';

// 导入API服务
import { generateComponent, checkHealth } from './services/api';

function App() {
  // ===== 状态管理 =====
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [serviceStatus, setServiceStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('preview'); // preview | code | docs

  // ===== 生命周期 =====
  useEffect(() => {
    // 组件挂载时检查后端服务状态
    checkHealth().then(status => {
      setServiceStatus(status);
    });
  }, []);

  // ===== 事件处理 =====

  /**
   * 处理生成请求
   * 这是整个应用的核心流程，触发多Agent协作
   */
  const handleGenerate = async (input) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await generateComponent(input);
      
      if (data.success) {
        setResult(data);
        setActiveTab('preview');
      } else {
        setError(data.error || '生成失败');
      }
    } catch (err) {
      setError(err.message || '网络请求失败');
    } finally {
      setIsLoading(false);
    }
  };

  // ===== 渲染 =====
  return (
    <div className="min-h-screen bg-[#0f0f23]">
      {/* 顶部导航栏 */}
      <header className="border-b border-white/10 bg-[#0f0f23]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                AI Component Studio
              </h1>
              <p className="text-xs text-indigo-300/70">
                AI驱动的前端组件设计系统
              </p>
            </div>
          </div>

          {/* 服务状态指示 */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">服务状态:</span>
            {serviceStatus?.status === 'ok' ? (
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                运行中
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                检查中...
              </span>
            )}
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* 标题区域 */}
        <div className="text-center mb-10 animate-slide-up">
          <h2 className="text-4xl font-bold text-white mb-4 glow-text">
            用自然语言生成前端组件
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            描述你的组件需求，<span className="text-indigo-400">4个AI Agent</span>协作完成
            需求分析、代码生成、文档编写和质量审查
          </p>

          {/* 特性标签 */}
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {[
              { icon: Bot, label: '多Agent协作' },
              { icon: Code2, label: 'React + Tailwind' },
              { icon: FileText, label: '自动文档' },
              { icon: Shield, label: '质量审查' },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300"
              >
                <item.icon className="w-4 h-4 text-indigo-400" />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        {/* 输入面板 */}
        <InputPanel 
          value={userInput}
          onChange={setUserInput}
          onSubmit={handleGenerate}
          isLoading={isLoading}
        />

        {/* Agent流程可视化（仅在生成时或生成完成后显示） */}
        {(isLoading || result) && (
          <AgentFlow 
            isLoading={isLoading}
            timeline={result?.timeline || []}
          />
        )}

        {/* 错误提示 */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
            <p className="font-medium">生成失败</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        )}

        {/* 结果展示区域 */}
        {result && (
          <div className="mt-8 animate-slide-up">
            {/* Tab 切换 */}
            <div className="flex gap-2 mb-6">
              {[
                { id: 'preview', label: '实时预览', icon: Zap },
                { id: 'code', label: '组件代码', icon: Code2 },
                { id: 'docs', label: '使用文档', icon: FileText },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 内容面板 */}
            <div className="glass-card p-6">
              {activeTab === 'preview' && (
                <PreviewPanel 
                  code={result.data?.code?.data?.code}
                  requirement={result.data?.requirement?.data}
                  savedFiles={result.savedFiles}
                />
              )}
              {activeTab === 'code' && (
                <CodePanel 
                  code={result.data?.code?.data?.code}
                  review={result.data?.review?.data}
                />
              )}
              {activeTab === 'docs' && (
                <DocPanel 
                  docs={result.data?.docs?.data?.markdown}
                />
              )}
            </div>

            {/* 审查报告卡片 */}
            {result.data?.review?.data && (
              <div className="mt-6 glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-lg font-semibold text-white">质量审查报告</h3>
                  <div className={`ml-auto px-3 py-1 rounded-full text-sm font-bold ${
                    result.data.review.data.score >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                    result.data.review.data.score >= 70 ? 'bg-amber-500/20 text-amber-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {result.data.review.data.score}分
                  </div>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                  {result.data.review.data.summary}
                </p>
                {result.data.review.data.issues && (
                  <div className="space-y-2">
                    {result.data.review.data.issues.map((issue, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg text-sm ${
                          issue.level === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-300' :
                          issue.level === 'warning' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300' :
                          'bg-blue-500/10 border border-blue-500/20 text-blue-300'
                        }`}
                      >
                        <div className="font-medium mb-1">{issue.message}</div>
                        <div className="text-xs opacity-80">💡 {issue.suggestion}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-white/10 mt-16 py-8 text-center text-slate-500 text-sm">
        <p>AI Component Studio - 使用 AI Agent 驱动开发</p>
        <p className="mt-1 text-xs">Built with React + Node.js + 国产大模型</p>
      </footer>
    </div>
  );
}

export default App;
