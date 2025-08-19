import { WebContainer } from '@webcontainer/api';

// 全局变量
let webcontainerInstance;
let iframe;
let statusElement;
let currentPreviewUrl; // 存储从 server-ready 事件获取的 URL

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
        // 监听服务启动事件
        webcontainerInstance.on('server-ready', (port, url) => {
            console.log('webcontainerInstance.on ', url, port)
            loadPreview(url)
        })
        console.log('WebContainer 初始化成功');
        updateStatus('WebContainer 初始化成功，正在启动开发服务器...');
        
        // 将文件写入 WebContainer
        await writeFilesToWebContainer();
        
        // 启动开发服务器
        await startDevServer();
        
        // 设置文件监听
        await setupFileWatchers();
        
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
    host: "0.0.0.0"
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
            // if (serverProcess.stdout) {
            //     serverProcess.stdout.pipeTo(new WritableStream({
            //         write(data) {
            //             console.log('服务器输出:', data);
            //             // 检查服务器是否已启动
            //             if (data.includes('Local:') && data.includes('http')) {
            //                 updateStatus('开发服务器已启动，正在加载预览...');
            //                 loadPreview();
            //             }
            //         }
            //     }));
            // }
            
            // 设置超时作为备用方案
            // setTimeout(() => {
            //     if (iframe.src === 'about:blank' || !iframe.src) {
            //         updateStatus('开发服务器已启动，正在加载预览...');
            //         loadPreview();
            //     }
            // }, 5000);
            
            console.log('Vite 开发服务器启动中...');
        } catch (spawnError) {
            console.error('启动服务器时出错:', spawnError);
            // // 尝试备用方案
            // await startFallbackServer();
        }
    } catch (error) {
        console.error('启动开发服务器失败:', error);
        throw error;
    }
}


// 加载预览
async function loadPreview(serverUrl) {
    try {
        // 只使用从 server-ready 事件传入的 URL
        if (serverUrl) {
            // 存储 URL 到全局变量
            currentPreviewUrl = serverUrl;
            
            // 设置 iframe 的 src
            iframe.src = serverUrl;
            console.log('使用 WebContainer 服务器 URL:', serverUrl);
            
            // 添加 iframe 加载完成事件监听
            iframe.addEventListener('load', () => {
                updateStatus('预览已加载，正在监听文件变化...');
            });
        } else {
            console.log('没有提供有效的服务器 URL');
        }
    } catch (error) {
        console.error('加载预览失败:', error);
        updateStatus(`加载预览失败: ${error.message}`);
    }
}

// 设置文件监听
async function setupFileWatchers() {
    try {
        // 监听 index.html 文件变化
        const indexHtmlWatcher = await webcontainerInstance.fs.watch('/index.html', { persistent: true });
        indexHtmlWatcher.on('change', (event) => {
            console.log('index.html 已更改');
            handleFileChange();
        });
        
        // 监听 style.css 文件变化
        const styleCssWatcher = await webcontainerInstance.fs.watch('/style.css', { persistent: true });
        styleCssWatcher.on('change', (event) => {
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