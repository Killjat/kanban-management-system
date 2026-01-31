const express = require('express');
const cors = require('cors');
const path = require('path');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3002; // 使用不同的端口

// 中间件
app.use(cors());
app.use(express.json());

// 静态文件服务
app.use('/public', express.static(path.join(__dirname, 'public')));

// API路由
app.use('/api/tasks', taskRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'kanban-management-system',
    timestamp: new Date().toISOString()
  });
});

// 看板管理系统主页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// 所有其他路由都返回看板页面
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`📋 看板管理系统启动成功`);
  console.log(`本地访问: http://localhost:${PORT}`);
  console.log(`公网访问: http://0.0.0.0:${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/api/health`);
  console.log(`⚠️  注意：这是开发团队内部工具，不对外开放`);
});