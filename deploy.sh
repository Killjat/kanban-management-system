#!/bin/bash

# 看板管理系统部署脚本
echo "📋 部署看板管理系统..."

# 安装依赖
npm install

# 创建日志目录
mkdir -p logs

# 启动服务
pm2 start ecosystem.config.js --env production

echo "✅ 看板管理系统部署完成！"
echo "📋 访问地址: http://localhost:3002"
echo "⚠️  注意：这是内部开发工具，建议只在内网访问"