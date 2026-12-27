# 纸帆邮差 · 云上邮路
平台跳跃 · Visual Coding 网页游戏 · 中等　v2.0

![起点](evidence/start.png)

用左右键移动、空格跳跃、E 投递、R 重开。触屏可按住方向并点跳跃。第一封在升降台上，第二封在中间的固定平台。要走两封信的检验路线，在第二封后先短跳落到右下升降台左缘，再走到右侧起跳；投递被拒后，从邮筒向左跳到高台补信。正常游玩也可直接收齐三封。

## 运行与分发
仅给答题者 brief 和 inputs 两个目录。保留 index.html、serve.mjs、reference、rubric、evidence 和来源表用于验收。完整仓库根目录运行

    node serve.mjs

在 Chromium 打开终端输出的本机地址，按 Ctrl+C 关闭。使用 Node.js 22 自带模块，源码即成品，无需构建、安装依赖或联网。直接双击入口会遇到浏览器文件协议限制。验证环境为 Windows 10 x64、Node.js 22.23.1、Chromium 161.0.8219.4。

## 浏览器验收
按 rubric 评分表手工操作无需安装工具。如需额外自动化，在独立测试副本中执行

    npm install --no-save --package-lock=false playwright@1.64.0
    npx playwright install chromium
    node rubric/browser.mjs

若已有浏览器与 Playwright，第三条可采用本次实测形式 node rubric/browser.mjs "<Chromium 可执行文件>" "<Playwright 的 index.mjs>"，省去前两条。测试自动启动服务，拦截站外请求，异常时非零退出，截图写入新的 check-时间戳 目录。evidence 保留实跑截图及控制台输出节选（去除动态端口）。

## 确定性回放
切换阵风会开始新局。P 暂停，落点提示可关闭，指南可展开。计时从首次跳跃或移动算起。云港设有两条风况不同的路线，共用一张地图与投递任务。

另可直接执行 node rubric/replay.mjs，无需浏览器。route.json 中 ranges 为 [开始帧，结束帧，方向]，含首不含尾。jump、send、reset 记录脉冲帧。游戏本身不加载测试数据。脚本对比两次回放，单独验证错误判据会被拒绝、空中二跳、浮台整周期和跌落恢复。浏览器脚本按固定时钟派发相同的键盘事件，再以实际指针点击检查触控按钮。
