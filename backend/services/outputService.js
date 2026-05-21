/**
 * OutputService - 输出结果保存服务
 *
 * 职责：
 * 1. 在每次 AI 生成后，将结果自动保存到本地文件
 * 2. 生成独立的预览 HTML 页面
 * 3. 记录元数据（生成时间、需求描述等）
 */

const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '..', 'output');

// 确保输出目录存在
function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
}

/**
 * 保存完整的生成结果
 * @param {Object} result - API 返回的完整结果
 * @returns {Object} { dir, files } 保存的目录和文件列表
 */
function saveResult(result) {
  ensureOutputDir();

  const { data, meta } = result;
  const timestamp = Date.now();
  const outputDir = path.join(OUTPUT_DIR, `output_${timestamp}`);

  // 创建输出子目录
  fs.mkdirSync(outputDir, { recursive: true });

  const files = [];

  // 1. 保存生成的组件代码
  const code = data?.code?.data?.code || '';
  const codeFile = path.join(outputDir, 'component.jsx');
  if (code) {
    fs.writeFileSync(codeFile, code, 'utf-8');
    files.push({ name: 'component.jsx', path: codeFile, label: '组件代码' });
  }

  // 2. 保存需求分析 JSON
  const requirement = data?.requirement?.data;
  if (requirement) {
    const reqFile = path.join(outputDir, 'requirement.json');
    fs.writeFileSync(reqFile, JSON.stringify(requirement, null, 2), 'utf-8');
    files.push({ name: 'requirement.json', path: reqFile, label: '需求分析' });
  }

  // 3. 保存文档
  const docs = data?.docs?.data?.markdown || '';
  if (docs) {
    const docFile = path.join(outputDir, 'docs.md');
    fs.writeFileSync(docFile, docs, 'utf-8');
    files.push({ name: 'docs.md', path: docFile, label: '使用文档' });
  }

  // 4. 保存审查报告
  const review = data?.review?.data;
  if (review) {
    const reviewFile = path.join(outputDir, 'review.json');
    fs.writeFileSync(reviewFile, JSON.stringify(review, null, 2), 'utf-8');
    files.push({ name: 'review.json', path: reviewFile, label: '质量审查' });
  }

  // 5. 生成独立的预览 HTML
  const htmlContent = generatePreviewHtml(code, requirement, meta);
  const htmlFile = path.join(outputDir, 'preview.html');
  fs.writeFileSync(htmlFile, htmlContent, 'utf-8');
  files.push({ name: 'preview.html', path: htmlFile, label: '独立预览页' });

  // 6. 保存元数据
  const metadata = {
    timestamp: meta?.timestamp || new Date().toISOString(),
    input: meta?.input || '',
    totalDuration: meta?.totalDuration || 0,
    files: files.map(f => f.path),
  };
  const metaFile = path.join(outputDir, 'metadata.json');
  fs.writeFileSync(metaFile, JSON.stringify(metadata, null, 2), 'utf-8');

  console.log('📁 结果已保存到:', outputDir);

  return {
    dir: outputDir,
    files: files.map(f => ({
      ...f,
      url: `/api/output/${path.basename(outputDir)}/${f.name}`,
    })),
  };
}

/**
 * 生成独立的预览 HTML 页面
 * 使用 jsdelivr CDN（在中国访问速度较好）
 */
function generatePreviewHtml(code, requirement, meta) {
  if (!code) {
    return '<html><body><h2>暂无代码</h2></body></html>';
  }

  // 处理代码：去掉 import，替换 export default
  let processed = code;
  processed = processed.replace(/import\s+.*?from\s+['"][^'"]+['"];?\n?/g, '');
  processed = processed.replace(
    /export\s+default\s+(?:function\s+(\w+)|(\w+))\b/g,
    (match, n1, n2) => {
      const name = n1 || n2;
      return 'window.__Comp = function ' + name;
    }
  );

  const inputText = meta?.input || '未记录';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI 生成组件预览</title>
  <script src="https://cdn.jsdelivr.net/npm/react@18/umd/react.development.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@babel/standalone/babel.min.js"></script>
  <style>
    body { margin: 0; background: #f1f5f9; font-family: system-ui, sans-serif; }
    .container { max-width: 800px; margin: 0 auto; padding: 2rem; }
    .header { background: white; border-radius: 12px; padding: 1rem 1.5rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header h1 { margin: 0; font-size: 1.25rem; color: #1e293b; }
    .header p { margin: 0.25rem 0 0; font-size: 0.875rem; color: #64748b; }
    .preview-box { background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); min-height: 200px; display: flex; align-items: center; justify-content: center; }
    #root { width: 100%; }
    .error { color: #dc2626; padding: 1rem; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>\uD83E\uDD16 AI \u7EC4\u4EF6\u751F\u6210\u5668</h1>
      <p>\u7528\u6237\u9700\u6C42: ${inputText}</p>
    </div>
    <div class="preview-box">
      <div id="root">\u52A0\u8F7D\u4E2D...</div>
    </div>
  </div>

  <script type="text/babel">
    // 图标 fallback
    function nI() { return null; }
    var Loader2 = nI, Send = nI, User = nI, Github = nI, Twitter = nI;
    var Linkedin = nI, Mail = nI, Phone = nI, Globe = nI, Heart = nI;
    var Star = nI, Bell = nI, Settings = nI, Menu = nI, Search = nI;
    var Plus = nI, Edit = nI, Trash2 = nI, Calendar = nI, MapPin = nI;
    var Home = nI, ExternalLink = nI, Check = nI, X = nI;

    // 组件代码
    ${processed}

    try {
      var C = window.__Comp;
      if (C) {
        ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(C, {}));
      }
    } catch(e) {
      document.getElementById('root').innerHTML = '<div class="error"><h3>\u6E32\u67D3\u5931\u8D25</h3><p>' + e.message + '</p></div>';
    }
  </script>
</body>
</html>`;
}

module.exports = { saveResult };
