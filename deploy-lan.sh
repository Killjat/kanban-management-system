#!/bin/bash

# 看板管理系统局域网部署脚本
echo "🌐 开始局域网部署看板管理系统..."

# 检查Node.js环境
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    echo "💡 安装方法："
    echo "   - macOS: brew install node"
    echo "   - Ubuntu: sudo apt install nodejs npm"
    echo "   - CentOS: sudo yum install nodejs npm"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

# 显示当前Node.js版本
echo "📋 Node.js 版本: $(node --version)"
echo "📋 npm 版本: $(npm --version)"

# 安装依赖
echo "📦 安装项目依赖..."
npm install

# 检查依赖安装是否成功
if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败，请检查网络连接"
    exit 1
fi

# 创建必要的目录
echo "📁 创建必要目录..."
mkdir -p logs
mkdir -p database

# 检查数据库文件
if [ ! -f "database/kanban.db" ]; then
    echo "📊 初始化数据库..."
    # 数据库会在首次启动时自动创建
fi

# 获取本机IP地址
get_local_ip() {
    # macOS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
    # Linux
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        LOCAL_IP=$(hostname -I | awk '{print $1}')
    else
        LOCAL_IP="localhost"
    fi
    echo $LOCAL_IP
}

LOCAL_IP=$(get_local_ip)
PORT=${PORT:-3002}

echo ""
echo "🚀 启动看板管理系统..."
echo "📍 本机IP: $LOCAL_IP"
echo "🔗 局域网访问地址:"
echo "   http://$LOCAL_IP:$PORT"
echo "   http://localhost:$PORT"
echo ""
echo "⚠️  注意事项:"
echo "   1. 确保防火墙允许端口 $PORT 的访问"
echo "   2. 局域网内其他设备可通过 http://$LOCAL_IP:$PORT 访问"
echo "   3. 按 Ctrl+C 停止服务"
echo ""

# 设置环境变量
export NODE_ENV=production
export PORT=$PORT

# 启动服务
echo "▶️  正在启动服务..."
node server.js