# WebContainer 实时预览演示

这是一个使用 WebContainer API 实现的 HTML 文件实时预览演示项目。该项目展示了如何在浏览器中直接运行 Node.js 环境，并实现实时的代码预览功能。

## 功能特点

- 🚀 **浏览器内 Node.js 环境**：使用 WebContainer API 在浏览器中直接运行 Node.js，无需本地安装
- 🔄 **实时预览**：支持 HTML 文件的实时预览，修改后立即在 iframe 中显示
- 🛠️ **Vite 集成**：集成 Vite 作为开发服务器，提供快速的热重载体验
- 📱 **响应式设计**：适配不同屏幕尺寸的设备
- 🔧 **简单易用**：提供简洁的用户界面，易于理解和使用

## 技术栈

- **WebContainer API**：在浏览器中运行 Node.js 环境的核心技术
- **Vite**：前端开发服务器和构建工具
- **HTML/CSS/JavaScript**：项目的基础技术栈
- **ES Modules**：使用现代 JavaScript 模块系统

## 安装和运行

### 前提条件

- 现代浏览器（支持 ES Modules 和 WebContainer API）
- Node.js（用于本地开发，可选）

### 安装步骤

1. 克隆项目到本地：
```bash
git clone https://github.com/your-username/001-webcontainer-demo.git
cd 001-webcontainer-demo
```

2. 安装依赖：
```bash
npm install
```

### 运行项目

1. 启动开发服务器：
```bash
npm run dev
```

2. 打开浏览器访问 `http://localhost:5173`，即可看到演示界面。

## 项目结构

```
001-webcontainer-demo/
├── demo/                    # 演示文件目录
│   ├── index.html          # 演示用的 HTML 文件
│   ├── style.css           # 演示用的 CSS 文件
│   ├── vite.config.js      # 演示用的 Vite 配置
│   └── package.json        # 演示用的包配置
├── index.html              # 主页面
├── main.js                 # 主要的 JavaScript 逻辑
├── style.css               # 主页面的样式
├── vite.config.js          # Vite 配置文件
├── package.json            # 项目依赖和脚本
├── .gitignore              # Git 忽略文件
└── README.md               # 项目说明文档
```

## 使用示例

1. **启动预览**：
   - 打开项目后，WebContainer 会自动初始化
   - 系统会将 demo 目录下的文件加载到 WebContainer 环境中
   - 启动 Vite 开发服务器后，预览内容会自动显示在 iframe 中

2. **实时编辑**：
   - 修改 demo 目录下的 HTML 或 CSS 文件
   - 保存后，预览内容会自动更新

3. **状态监控**：
   - 底部状态栏会显示当前系统状态
   - 包括初始化、文件加载、服务器启动等各个阶段

## 工作原理

1. **初始化 WebContainer**：
   - 使用 `WebContainer.boot()` 创建一个浏览器内的 Node.js 环境
   - 设置工作目录和 COEP 策略

2. **文件写入**：
   - 将 demo 目录下的文件内容读取并写入 WebContainer 文件系统
   - 动态生成 Vite 配置文件

3. **启动开发服务器**：
   - 在 WebContainer 中安装 Vite
   - 使用 `npx vite` 启动开发服务器
   - 监听 `server-ready` 事件获取服务器 URL

4. **实时预览**：
   - 将服务器 URL 设置为 iframe 的 src 属性
   - 通过 WebContainer 的文件系统监控实现实时更新

## 贡献指南

欢迎提交 Issue 和 Pull Request 来改进这个项目！

### 开发流程

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

### 代码规范

- 使用 ES6+ 语法
- 遵循现有的代码风格
- 添加必要的注释

## 许可证

本项目采用 ISC 许可证。详情请参阅 [LICENSE](LICENSE) 文件。

## 常见问题

### Q: 为什么选择 WebContainer 而不是传统的本地开发环境？

A: WebContainer 允许在浏览器中直接运行 Node.js 环境，无需本地安装，非常适合在线代码编辑器、教学平台和演示场景。

### Q: 支持哪些浏览器？

A: 需要支持 ES Modules 和 SharedArrayBuffer 的现代浏览器，如最新版本的 Chrome、Firefox 和 Edge。

### Q: 可以预览其他类型的文件吗？

A: 目前主要支持 HTML/CSS/JavaScript 文件，但可以通过扩展支持更多文件类型。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue：[GitHub Issues](https://github.com/your-username/001-webcontainer-demo/issues)
- 邮箱：your-email@example.com

---

⭐ 如果这个项目对您有帮助，请考虑给我们一个 Star！