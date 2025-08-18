import { WebContainer } from '@webcontainer/api';

// 全局变量
let webcontainerInstance;
let iframe;
let statusElement;

// 初始化函数
async function init() {
    // 获取 DOM 元素
    iframe = document.getElementById('preview');
    statusElement = document.getElementById('status');
    
    try {
        // 更新状态
        updateStatus('正在初始化 WebContainer...');
        
        // 初始化 WebContainer
        webcontainerInstance = await WebContainer.boot({ workdirName: 'projects', coep: 'credentialless' });

        console.log('WebContainer 初始化成功');
        updateStatus('WebContainer 初始化成功，正在启动开发服务器...');
        
        // 将文件写入 WebContainer
        await writeFilesToWebContainer();
        
        // 启动开发服务器
        await startDevServer();
        
        // 设置文件监听
        setupFileWatchers();
        
        updateStatus('WebContainer 已准备就绪，文件监听已启动');
    } catch (error) {
        console.error('初始化失败:', error);
        updateStatus(`初始化失败: ${error.message}`);
    }
}

// 将文件写入 WebContainer
async function writeFilesToWebContainer() {
    try {
        // 读取本地文件内容
        const indexHtmlContent = await fetch('./index.html').then(res => res.text());
        const styleCssContent = await fetch('./style.css').then(res => res.text());
        
        // 写入 WebContainer
        await webcontainerInstance.fs.writeFile('/index.html', indexHtmlContent);
        await webcontainerInstance.fs.writeFile('/style.css', styleCssContent);
        
        // 创建一个简单的 Vite 配置文件
        const viteConfig = `
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    host: true
  }
});
        `;
        await webcontainerInstance.fs.writeFile('/vite.config.js', viteConfig);
        
        console.log('文件已写入 WebContainer');
    } catch (error) {
        console.error('写入文件到 WebContainer 失败:', error);
        throw error;
    }
}

// 启动开发服务器
async function startDevServer() {
    try {
        // 安装 Vite
        updateStatus('正在安装 Vite...');
        const installProcess = await webcontainerInstance.spawn('npm', ['install', 'vite']);
        const installExitCode = await installProcess.exit;
        
        if (installExitCode !== 0) {
            throw new Error(`Vite 安装失败，退出代码: ${installExitCode}`);
        }
        
        // 启动 Vite 开发服务器
        updateStatus('正在启动 Vite 开发服务器...');
        
        // 使用更简单的服务器启动方式
        try {
            // 先尝试使用 npx vite
            const serverProcess = await webcontainerInstance.spawn('npx', ['vite', '--host']);
            
            // 监听服务器启动
            if (serverProcess.stdout) {
                serverProcess.stdout.pipeTo(new WritableStream({
                    write(data) {
                        console.log('服务器输出:', data);
                        // 检查服务器是否已启动
                        if (data.includes('Local:') && data.includes('http')) {
                            updateStatus('开发服务器已启动，正在加载预览...');
                            loadPreview();
                        }
                    }
                }));
            }
            
            // 设置超时作为备用方案
            setTimeout(() => {
                if (iframe.src === 'about:blank' || !iframe.src) {
                    updateStatus('开发服务器已启动，正在加载预览...');
                    loadPreview();
                }
            }, 5000);
            
            console.log('Vite 开发服务器启动中...');
        } catch (spawnError) {
            console.error('启动服务器时出错:', spawnError);
            // 尝试备用方案
            await startFallbackServer();
        }
    } catch (error) {
        console.error('启动开发服务器失败:', error);
        throw error;
    }
}

// 备用服务器启动方案
async function startFallbackServer() {
    try {
        updateStatus('正在尝试备用服务器...');
        
        // 创建一个简单的 HTTP 服务器
        const serverCode = `
const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/index.html') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(fs.readFileSync('/index.html', 'utf8'));
    } else if (req.url === '/style.css') {
        res.writeHead(200, { 'Content-Type': 'text/css' });
        res.end(fs.readFileSync('/style.css', 'utf8'));
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(5173, '0.0.0.0', () => {
    console.log('备用服务器已启动在 http://localhost:5173');
});
        `;
        
        await webcontainerInstance.fs.writeFile('/server.js', serverCode);
        const serverProcess = await webcontainerInstance.spawn('node', ['server.js']);
        
        // 等待服务器启动
        setTimeout(() => {
            updateStatus('备用服务器已启动，正在加载预览...');
            loadPreview();
        }, 2000);
        
    } catch (error) {
        console.error('启动备用服务器失败:', error);
        throw error;
    }
}

// 加载预览
function loadPreview() {
    try {
        // 使用 WebContainer 的服务器 URL 而不是 localhost
        const serverUrl = webcontainerInstance ? webcontainerInstance.getServerUrl() : null;
        
        if (serverUrl) {
            iframe.src = serverUrl;
            console.log('使用 WebContainer 服务器 URL:', serverUrl);
        } else {
            // 如果没有获取到服务器 URL，使用备用方案
            iframe.src = 'http://localhost:5173/';
            console.log('使用备用 localhost URL');
        }
        
        // 添加 iframe 加载完成事件监听
        iframe.addEventListener('load', () => {
            updateStatus('预览已加载，正在监听文件变化...');
        });
        
        // 添加 iframe 错误事件监听
        iframe.addEventListener('error', () => {
            updateStatus('预览加载失败，正在尝试备用方案...');
            // 尝试使用 WebContainer 的内部 URL
            setTimeout(() => {
                iframe.src = 'about:blank';
                iframe.contentDocument.open();
                iframe.contentDocument.write('<h1>WebContainer 预览</h1><p>服务器正在运行，但无法直接访问。请查看控制台输出。</p>');
                iframe.contentDocument.close();
            }, 1000);
        });
    } catch (error) {
        console.error('加载预览失败:', error);
        updateStatus(`加载预览失败: ${error.message}`);
    }
}

// 设置文件监听
function setupFileWatchers() {
    try {
        // 监听 index.html 文件变化
        const indexHtmlWatcher = webcontainerInstance.fs.watch('/index.html', { persistent: true });
        indexHtmlWatcher.addEventListener('change', (event) => {
            console.log('index.html 已更改');
            handleFileChange();
        });
        
        // 监听 style.css 文件变化
        const styleCssWatcher = webcontainerInstance.fs.watch('/style.css', { persistent: true });
        styleCssWatcher.addEventListener('change', (event) => {
            console.log('style.css 已更改');
            handleFileChange();
        });
        
        console.log('文件监听已设置');
    } catch (error) {
        console.error('设置文件监听失败:', error);
        updateStatus(`设置文件监听失败: ${error.message}`);
    }
}

// 处理文件变化
async function handleFileChange() {
    try {
        updateStatus('检测到文件变化，正在更新 WebContainer 中的文件...');
        
        // 读取本地文件内容
        const indexHtmlContent = await fetch('./index.html').then(res => res.text());
        const styleCssContent = await fetch('./style.css').then(res => res.text());
        
        // 更新 WebContainer 中的文件
        await webcontainerInstance.fs.writeFile('/index.html', indexHtmlContent);
        await webcontainerInstance.fs.writeFile('/style.css', styleCssContent);
        
        // 刷新 iframe
        updateStatus('正在刷新预览...');
        iframe.src = iframe.src; // 重新加载 iframe
        
        // 添加延迟以确保文件已更新
        setTimeout(() => {
            updateStatus('预览已更新，继续监听文件变化...');
        }, 1000);
    } catch (error) {
        console.error('处理文件变化失败:', error);
        updateStatus(`处理文件变化失败: ${error.message}`);
    }
}

// 更新状态文本
function updateStatus(message) {
    if (statusElement) {
        statusElement.textContent = message;
    }
    console.log('状态更新:', message);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);