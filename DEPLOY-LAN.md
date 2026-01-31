# 局域网部署指南

本文档详细说明如何在局域网环境中部署看板管理系统，让团队成员可以通过局域网访问。

## 🎯 部署方式选择

### 方式一：直接部署（推荐新手）
适合快速测试和小团队使用
```bash
./deploy-lan.sh
```

### 方式二：PM2部署（推荐生产）
适合需要进程管理和自动重启的场景
```bash
./deploy-lan-pm2.sh
```

### 方式三：Docker部署（推荐运维）
适合容器化环境和复杂部署需求
```bash
./deploy-docker-lan.sh
```

## 📋 部署前准备

### 1. 系统要求
- **操作系统**: macOS, Linux, Windows
- **Node.js**: 18.0+ 
- **内存**: 最少 512MB
- **存储**: 最少 100MB

### 2. 网络要求
- 确保部署机器在局域网内
- 防火墙开放端口 3002
- 局域网内设备可以互相访问

### 3. 权限要求
- 安装软件的权限（如需安装Node.js、PM2等）
- 创建文件和目录的权限

## 🚀 快速部署

### 步骤1: 克隆项目
```bash
git clone <repository-url>
cd kanban-management-system
```

### 步骤2: 选择部署方式
```bash
# 方式一：直接部署
./deploy-lan.sh

# 方式二：PM2部署
./deploy-lan-pm2.sh

# 方式三：Docker部署
./deploy-docker-lan.sh
```

### 步骤3: 访问系统
部署成功后，控制台会显示访问地址：
- 本机访问: `http://localhost:3002`
- 局域网访问: `http://[本机IP]:3002`

## 🔧 详细配置

### 环境变量配置
创建 `.env` 文件自定义配置：
```bash
# 服务端口
PORT=3002

# 运行环境
NODE_ENV=production

# 数据库路径（可选）
DB_PATH=./database/kanban.db
```

### 防火墙配置

#### macOS
```bash
# 允许端口3002
sudo pfctl -f /etc/pf.conf
```

#### Ubuntu/Debian
```bash
sudo ufw allow 3002
sudo ufw reload
```

#### CentOS/RHEL
```bash
sudo firewall-cmd --permanent --add-port=3002/tcp
sudo firewall-cmd --reload
```

#### Windows
1. 打开"Windows Defender 防火墙"
2. 点击"高级设置"
3. 新建入站规则，允许端口3002

### Nginx反向代理（可选）
如果需要通过80端口访问或需要更好的性能：

1. 安装Nginx
2. 使用提供的配置文件：
```bash
sudo cp nginx-lan.conf /etc/nginx/sites-available/kanban
sudo ln -s /etc/nginx/sites-available/kanban /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 📊 管理和监控

### PM2管理命令
```bash
# 查看状态
pm2 status

# 查看日志
pm2 logs kanban-lan

# 重启服务
pm2 restart kanban-lan

# 停止服务
pm2 stop kanban-lan

# 删除服务
pm2 delete kanban-lan
```

### Docker管理命令
```bash
# 查看容器状态
docker-compose -f docker-compose.lan.yml ps

# 查看日志
docker-compose -f docker-compose.lan.yml logs -f

# 重启服务
docker-compose -f docker-compose.lan.yml restart

# 停止服务
docker-compose -f docker-compose.lan.yml down
```

### 健康检查
访问健康检查端点确认服务状态：
```bash
curl http://localhost:3002/api/health
```

## 🔒 安全配置

### 1. 网络安全
- 仅在可信的局域网环境中部署
- 不要将服务暴露到公网
- 定期更新系统和依赖

### 2. 访问控制
如果使用Nginx，可以配置IP白名单：
```nginx
# 只允许特定IP段访问
allow 192.168.1.0/24;
allow 10.0.0.0/8;
deny all;
```

### 3. 数据备份
定期备份数据库文件：
```bash
# 创建备份
cp database/kanban.db database/kanban-backup-$(date +%Y%m%d).db

# 自动备份脚本
echo "0 2 * * * cp /path/to/database/kanban.db /path/to/backup/kanban-\$(date +\%Y\%m\%d).db" | crontab -
```

## 🐛 故障排除

### 常见问题

#### 1. 端口被占用
```bash
# 查看端口占用
lsof -i :3002
netstat -tulpn | grep 3002

# 杀死占用进程
kill -9 <PID>
```

#### 2. 权限问题
```bash
# 修复文件权限
chmod -R 755 .
chown -R $USER:$USER .
```

#### 3. 依赖安装失败
```bash
# 清理npm缓存
npm cache clean --force

# 删除node_modules重新安装
rm -rf node_modules package-lock.json
npm install
```

#### 4. 数据库问题
```bash
# 检查数据库文件
ls -la database/
sqlite3 database/kanban.db ".tables"
```

### 日志查看
```bash
# 应用日志
tail -f logs/combined.log

# PM2日志
pm2 logs kanban-lan --lines 100

# Docker日志
docker-compose -f docker-compose.lan.yml logs -f --tail=100
```

## 📱 移动端访问

局域网内的移动设备也可以访问：
1. 确保移动设备连接到同一WiFi网络
2. 在移动浏览器中输入：`http://[服务器IP]:3002`
3. 建议添加到主屏幕作为Web应用

## 🔄 更新和维护

### 更新应用
```bash
# 拉取最新代码
git pull origin main

# 重新部署
./deploy-lan-pm2.sh
```

### 定期维护
- 定期备份数据库
- 监控磁盘空间使用
- 清理旧日志文件
- 更新系统依赖

## 📞 技术支持

如果遇到问题：
1. 查看日志文件获取错误信息
2. 检查网络连接和防火墙设置
3. 确认所有依赖正确安装
4. 联系开发团队获取支持

## 🎉 部署完成

部署成功后，团队成员可以：
- 通过局域网访问看板系统
- 创建和管理多个项目
- 协作处理任务和测试报备
- 实时查看项目进度

享受高效的团队协作体验！