#!/bin/bash

# 看板管理系统 Docker 局域网部署脚本
echo "🐳 看板管理系统 - Docker 局域网部署"
echo "===================================="

# 检查Docker环境
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    echo "💡 安装方法："
    echo "   - macOS: 下载 Docker Desktop"
    echo "   - Ubuntu: sudo apt install docker.io docker-compose"
    echo "   - CentOS: sudo yum install docker docker-compose"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

echo "📋 环境信息:"
echo "   Docker: $(docker --version)"
echo "   Docker Compose: $(docker-compose --version)"

# 获取本机IP地址
get_local_ip() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        LOCAL_IP=$(hostname -I | awk '{print $1}')
    else
        LOCAL_IP="localhost"
    fi
    echo $LOCAL_IP
}

LOCAL_IP=$(get_local_ip)

# 停止现有容器
echo ""
echo "🛑 停止现有容器..."
docker-compose -f docker-compose.lan.yml down

# 构建并启动容器
echo "🔨 构建并启动容器..."
docker-compose -f docker-compose.lan.yml up -d --build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 看板管理系统启动成功！"
    echo ""
    echo "🌐 访问地址:"
    echo "   局域网访问: http://$LOCAL_IP:3002"
    echo "   本机访问:   http://localhost:3002"
    echo ""
    echo "📊 管理命令:"
    echo "   查看状态:   docker-compose -f docker-compose.lan.yml ps"
    echo "   查看日志:   docker-compose -f docker-compose.lan.yml logs -f"
    echo "   重启服务:   docker-compose -f docker-compose.lan.yml restart"
    echo "   停止服务:   docker-compose -f docker-compose.lan.yml down"
    echo ""
    echo "⚠️  注意事项:"
    echo "   1. 确保防火墙允许端口 3002"
    echo "   2. 数据持久化在 ./database 目录"
    echo "   3. 日志文件在 ./logs 目录"
    echo ""
    
    # 等待服务启动
    echo "⏳ 等待服务启动..."
    sleep 10
    
    # 检查健康状态
    if curl -f http://localhost:3002/api/health > /dev/null 2>&1; then
        echo "✅ 服务健康检查通过"
    else
        echo "⚠️  服务可能还在启动中，请稍后访问"
    fi
    
    # 显示容器状态
    echo ""
    echo "📊 容器状态:"
    docker-compose -f docker-compose.lan.yml ps
    
    echo ""
    echo "🎉 部署完成！局域网内设备现在可以访问看板系统了。"
    
    # 可选：启动Nginx代理
    echo ""
    read -p "是否启动 Nginx 反向代理？(y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🚀 启动 Nginx 反向代理..."
        docker-compose -f docker-compose.lan.yml --profile with-nginx up -d
        echo "✅ Nginx 代理已启动，可通过 http://$LOCAL_IP 访问（80端口）"
    fi
    
else
    echo "❌ 启动失败，请检查错误信息"
    docker-compose -f docker-compose.lan.yml logs
    exit 1
fi