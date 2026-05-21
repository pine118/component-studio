/**
 * PreviewPanel - 组件预览面板
 *
 * 职责：
 * 1. 从后端加载独立预览 HTML 页面（iframe src 直接指向后端 URL）
 * 2. 展示保存的文件路径和相关信息
 */

import React from 'react';
import { Eye, Monitor, Smartphone, Tablet, FileText, FolderOpen, ExternalLink } from 'lucide-react';

function PreviewPanel({ code, requirement, savedFiles }) {
  const [deviceSize, setDeviceSize] = React.useState('desktop');

  // 找到预览页 URL
  const previewUrl = React.useMemo(() => {
    if (!savedFiles?.files) return null;
    const preview = savedFiles.files.find(f => f.name === 'preview.html');
    return preview ? preview.url : null;
  }, [savedFiles]);

  const sizeConfig = {
    mobile: { width: '375px', icon: Smartphone, label: '手机' },
    tablet: { width: '768px', icon: Tablet, label: '平板' },
    desktop: { width: '100%', icon: Monitor, label: '桌面' },
  };

  const currentSize = sizeConfig[deviceSize];

  // 如果没有代码，显示空状态
  if (!code) {
    return (
      <div className="text-center py-16 text-slate-500">
        <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>暂无预览内容</p>
        <p className="text-sm mt-2 text-slate-600">请在输入框中描述你的组件需求</p>
      </div>
    );
  }

  return (
    <div>
      {/* 预览工具栏 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Eye className="w-5 h-5 text-indigo-400" />
          实时预览
        </h3>

        <div className="flex gap-1 bg-white/5 rounded-lg p-1">
          {Object.entries(sizeConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setDeviceSize(key)}
              className={'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all ' +
                (deviceSize === key
                  ? 'bg-indigo-500 text-white'
                  : 'text-slate-400 hover:text-white')}
            >
              <config.icon className="w-3.5 h-3.5" />
              {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* 预览 iframe - 从后端 URL 加载 */}
      <div className="bg-slate-900/50 rounded-xl border border-white/10 overflow-hidden">
        <div
          className="mx-auto transition-all duration-300"
          style={{ maxWidth: currentSize.width }}
        >
          <iframe
            src={previewUrl || 'about:blank'}
            className="w-full h-[500px] border-0"
            title="组件预览"
          />
        </div>
      </div>

      {/* 保存文件信息 */}
      {savedFiles?.files && savedFiles.files.length > 0 && (
        <div className="mt-4 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <h4 className="text-sm font-medium text-emerald-300 flex items-center gap-2 mb-3">
            <FolderOpen className="w-4 h-4" />
            输出已自动保存到本地
          </h4>
          <div className="space-y-1.5">
            {savedFiles.files.map((file, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  {file.label}
                </span>
                <span className="text-slate-500 font-mono truncate ml-4 max-w-[300px]">
                  {file.path.split('\\').pop()}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            保存位置: {savedFiles.dir}
          </p>
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-2"
            >
              <ExternalLink className="w-3 h-3" />
              在浏览器中打开预览页
            </a>
          )}
        </div>
      )}

      {/* 需求摘要 */}
      {requirement && (
        <div className="mt-4 p-4 rounded-lg bg-white/5 border border-white/10">
          <h4 className="text-sm font-medium text-white mb-2">识别到的需求：</h4>
          <div className="flex flex-wrap gap-2">
            {(requirement.features || []).map((feature, i) => (
              <span
                key={i}
                className="px-2 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-xs"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PreviewPanel;
