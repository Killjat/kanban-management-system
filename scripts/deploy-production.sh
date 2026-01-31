#!/bin/bash

# 看板管理系统生产环境部署脚本
set -e

echo "🚀 开始部署看板管理系统到生产环境..."

# 检查必要的环境
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 拉取最新代码
echo "📥 拉取最新代码..."
git pull origin main

# 停止现有服务
echo "🛑 停止现有服务..."
docker-compose down

# 构建新镜像
echo "🔨 构建新镜像..."
docker-compose build --no-cache

# 启动服务
echo "▶️  启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 健康检查
echo "🔍 检查服务状态..."
if curl -f http://localhost:3002/api/health > /dev/null 2>&1; then
    echo "✅ 看板管理系统部署成功！"
    echo "📋 访问地址: http://localhost:3002"
    echo "🔍 健康检查: http://localhost:3002/api/health"
else
    echo "❌ 服务启动失败，请检查日志"
    docker-compose logs
    exit 1
fi

echo "📊 查看运行状态:"
docker-compose ps