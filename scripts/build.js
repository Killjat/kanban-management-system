#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔨 开始构建看板管理系统...');

// 创建构建目录
const buildDir = path.join(__dirname, '../build');
if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir, { recursive: true });
}

// 需要复制的文件和目录
const filesToCopy = [
    'server.js',
    'package.json',
    'database',
    'routes',
    'utils',
    'public',
    'ecosystem.config.js',
    'ecosystem.lan.config.js'
];

// 复制文件
filesToCopy.forEach(item => {
    const srcPath = path.join(__dirname, '..', item);
    const destPath = path.join(buildDir, item);
    
    if (fs.existsSync(srcPath)) {
        if (fs.statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
        console.log(`✅ 已复制: ${item}`);
    } else {
        console.log(`⚠️  文件不存在: ${item}`);
    }
});

// 创建生产环境的package.json
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
delete packageJson.devDependencies;
packageJson.scripts = {
    start: "node server.js"
};

fs.writeFileSync(
    path.join(buildDir, 'package.json'), 
    JSON.stringify(packageJson, null, 2)
);

console.log('✅ 构建完成！');
console.log(`📁 构建目录: ${buildDir}`);

// 辅助函数：递归复制目录
function copyDir(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const files = fs.readdirSync(src);
    files.forEach(file => {
        const srcFile = path.join(src, file);
        const destFile = path.join(dest, file);
        
        if (fs.statSync(srcFile).isDirectory()) {
            copyDir(srcFile, destFile);
        } else {
            fs.copyFileSync(srcFile, destFile);
        }
    });
}