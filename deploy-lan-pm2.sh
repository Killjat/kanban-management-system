#!/bin/bash

# 看板管理系统局域网部署脚本 (PM2版本)
echo "🌐 看板管理系统 - 局域网部署 (PM2)"
echo "=================================="

# 检查Node.js环境
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    echo "💡 安装方法："
    echo "   - macOS: brew install node"
    echo "   - Ubuntu: sudo apt install nodejs npm"
    echo "   - CentOS: sudo yum install nodejs npm"
    exit 1
fi

# 检查PM2
if ! command -v pm2 &> /dev/null; then
    echo "📦 PM2 未安装，正在安装..."
    npm install -g pm2
    if [ $? -ne 0 ]; then
        echo "❌ PM2 安装失败，请手动安装: npm install -g pm2"
        exit 1
    fi
fi

echo "📋 环境信息:"
echo "   Node.js: $(node --version)"
echo "   npm: $(npm --version)"
echo "   PM2: $(pm2 --version)"

# 安装依赖
echo ""
echo "📦 安装项目依赖..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败，请检查网络连接"
    exit 1
fi

# 创建必要的目录
echo "📁 创建必要目录..."
mkdir -p logs
mkdir -p database

# 停止现有的PM2进程
echo "🛑 停止现有服务..."
pm2 stop kanban-lan 2>/dev/null || true
pm2 delete kanban-lan 2>/dev/null || true

# 获取本机IP地址
get_local_ip() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        LOCAL_IP=$(hostname -I | awk '{print $1}')
    else
        LOCAL_IP="localhost"
    fi
    echo $LOCAL_IP
}

LOCAL_IP=$(get_local_ip)
PORT=3002

# 启动PM2服务
echo ""
echo "🚀 启动看板管理系统..."
pm2 start ecosystem.lan.config.js

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 看板管理系统启动成功！"
    echo ""
    echo "🌐 访问地址:"
    echo "   局域网访问: http://$LOCAL_IP:$PORT"
    echo "   本机访问:   http://localhost:$PORT"
    echo ""
    echo "📊 管理命令:"
    echo "   查看状态:   pm2 status"
    echo "   查看日志:   pm2 logs kanban-lan"
    echo "   重启服务:   pm2 restart kanban-lan"
    echo "   停止服务:   pm2 stop kanban-lan"
    echo "   删除服务:   pm2 delete kanban-lan"
    echo ""
    echo "⚠️  注意事项:"
    echo "   1. 确保防火墙允许端口 $PORT"
    echo "   2. 服务已在后台运行，重启系统后需要重新启动"
    echo "   3. 数据库文件位于 database/kanban.db"
    echo ""
    
    # 显示PM2状态
    pm2 status
    
    echo ""
    echo "🎉 部署完成！局域网内设备现在可以访问看板系统了。"
else
    echo "❌ 启动失败，请检查错误信息"
    pm2 logs kanban-lan --lines 20
    exit 1
fi