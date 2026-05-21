/**
 * AgentFlow - 多Agent协作流程可视化
 * 
 * 职责：
 * 1. 展示4个Agent的执行状态
 * 2. 显示每个步骤的执行时间
 * 3. 用动画展示协作流程
 */

import React from 'react';
import { 
  Search, 
  Code2, 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  Loader2,
  ArrowRight
} from 'lucide-react';

// Agent配置信息
const AGENTS = [
  {
    id: 'requirement',
    name: '需求分析Agent',
    icon: Search,
    description: '解析自然语言，提取结构化需求',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'code',
    name: '代码生成Agent',
    icon: Code2,
    description: '生成React + Tailwind组件代码',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'doc',
    name: '文档生成Agent',
    icon: FileText,
    description: '自动生成组件API文档',
    color: 'from-orange-500 to-amber-500',
  },
  {
    id: 'review',
    name: '质量审查Agent',
    icon: ShieldCheck,
    description: '代码质量分析与优化建议',
    color: 'from-emerald-500 to-teal-500',
  },
];

function AgentFlow({ isLoading, timeline }) {
  /**
   * 获取Agent的执行状态
   */
  const getAgentStatus = (agentId) => {
    const entry = timeline.find(t => 
      t.agent.toLowerCase().includes(agentId)
    );
    if (!entry) return 'pending';
    return entry.status;
  };

  /**
   * 获取Agent的执行时间
   */
  const getAgentDuration = (agentId) => {
    const entry = timeline.find(t => 
      t.agent.toLowerCase().includes(agentId)
    );
    return entry?.duration;
  };

  return (
    <div className="mt-8 animate-slide-up">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        多Agent协作流程
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {AGENTS.map((agent, index) => {
          const status = getAgentStatus(agent.id);
          const duration = getAgentDuration(agent.id);
          const isActive = isLoading && status === 'pending' && 
            (index === 0 || getAgentStatus(AGENTS[index - 1].id) === 'success');
          const isCompleted = status === 'success';

          return (
            <div
              key={agent.id}
              className={`agent-card relative ${
                isActive ? 'animate-glow border-indigo-500/50' : ''
              } ${isCompleted ? 'border-emerald-500/30' : ''}`}
            >
              {/* 步骤编号 */}
              <div className={`absolute -top-3 -left-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                ${isCompleted ? 'bg-emerald-500 text-white' : 
                  isActive ? 'bg-indigo-500 text-white animate-pulse' : 
                  'bg-slate-700 text-slate-400'}`}>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </div>

              {/* 连接箭头（桌面端显示） */}
              {index < AGENTS.length - 1 && (
                <div className="hidden md:flex absolute -right-6 top-1/2 -translate-y-1/2 z-10">
                  <ArrowRight className={`w-5 h-5 ${
                    isCompleted ? 'text-emerald-500' : 'text-slate-600'
                  }`} />
                </div>
              )}

              {/* Agent图标 */}
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${agent.color} flex items-center justify-center mb-3`}>
                <agent.icon className="w-5 h-5 text-white" />
              </div>

              {/* Agent信息 */}
              <h4 className="font-semibold text-white text-sm mb-1">
                {agent.name}
              </h4>
              <p className="text-xs text-slate-400 mb-3">
                {agent.description}
              </p>

              {/* 状态指示 */}
              <div className="flex items-center gap-2">
                {isActive && (
                  <>
                    <Loader2 className="w-3 h-3 text-indigo-400 animate-spin" />
                    <span className="text-xs text-indigo-400">执行中...</span>
                  </>
                )}
                {isCompleted && (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span className="text-xs text-emerald-400">
                      完成 {duration ? `(${duration}ms)` : ''}
                    </span>
                  </>
                )}
                {!isActive && !isCompleted && (
                  <span className="text-xs text-slate-600">等待中</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AgentFlow;
