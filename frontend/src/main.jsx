/**
 * React 应用入口文件
 * 
 * 职责：
 * 1. 引入 React 和 ReactDOM
 * 2. 渲染根组件 App
 * 3. 引入全局样式
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// 创建 React 根节点并渲染应用
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
