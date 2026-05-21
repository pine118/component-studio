/**
 * API 服务 - 前端与后端通信
 * 
 * 职责：
 * 1. 封装 HTTP 请求
 * 2. 处理请求和响应数据
 * 3. 提供统一的错误处理
 */

/**
 * 发送生成请求到后端
 * @param {string} input - 用户的自然语言描述
 * @returns {Promise<Object>} 后端返回的完整结果
 */
export async function generateComponent(input) {
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ input }),
    });

    if (!response.ok) {
      throw new Error(`请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('API请求失败:', error);
    throw error;
  }
}

/**
 * 健康检查
 * @returns {Promise<Object>} 服务状态
 */
export async function checkHealth() {
  try {
    const response = await fetch('/api/health');
    return await response.json();
  } catch (error) {
    console.error('健康检查失败:', error);
    return { status: 'error' };
  }
}
