// PM2 局域网部署配置
const os = require('os');

// 获取本机IP地址
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      // 跳过内部地址和非IPv4地址
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  return 'localhost';
}

const localIP = getLocalIP();

module.exports = {
  apps: [{
    name: 'kanban-lan',
    script: 'server.js',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3002,
      HOST: '0.0.0.0' // 监听所有网络接口
    },
    error_file: './logs/lan-err.log',
    out_file: './logs/lan-out.log',
    log_file: './logs/lan-combined.log',
    time: true,
    max_memory_restart: '512M',
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'database'],
    
    // 启动后显示访问信息
    post_start: `echo "\n🌐 看板管理系统已启动！\n📍 局域网访问地址: http://${localIP}:3002\n📍 本机访问地址: http://localhost:3002\n"`
  }]
};