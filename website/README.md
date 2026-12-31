# iiisland 宣传网页

官网：https://iiisland.pages.dev。通过 Cloudflare Pages 的 Git 连接自动部署。

页面使用纯静态 HTML/CSS/JavaScript，无需安装依赖或构建。公开网站源码在本仓库的 `website/` 中维护，应用源码仍保留在私有仓库。

## 设计与交互

官网以 macOS 音乐伴侣为主题，桌面端依次展示桌面、实机截图、专注工作、同步歌词、锁屏、播放器、个性化和下载。参考 [Glassmorphism](https://github.com/luoqianshi/beautiful_web_template/tree/main/templates/Glassmorphism) 的深色玻璃材质。采用系统字体、柔光背景和 WebGL 玻璃材质。

- 两套样式按 760px 分界。较宽的窗口使用 `style.css`，宽度不超过 760px 时使用 `mobile.css`。两端共用截图、安装与 FAQ 内容，跨过断点时切换布局，保留选中的截图。
- `mobile.js` 负责四段无声循环，依次演示文稿上方切歌、歌词移动与入岛、锁屏卡片和两种外观。仅播放可见场景，顶部暂停按钮同时控制演示和截图轮播。开启减少动态效果时默认显示静帧。移动端支持复制官网链接，同时保留下载入口。
- 手机首屏之后展示六张实机截图。轮播区域至少一半可见时，每 4.5 秒切换一张。手动浏览时停止自动切换，暂停后重新播放可恢复。关闭脚本时可通过图片网格打开原图。
- 桌面端使用 `script.js` 在首屏、歌词和锁屏间共享无声播放进度。演示曲目与歌词为示例，逐曲偏移只在当前页面生效。用指针拖动歌词，也可聚焦后用方向键移动、Home 复位。首屏收起高度跟随菜单栏，展开只保留切歌、播放和进度控制。
- 第二屏「实机截图」支持点按侧卡、左右滑动和方向键切换，点按中间卡片查看原图。轮播提供桌面收起与展开对照，以及灵动岛、歌词、播放器、锁屏四项设置截图。开合与外观部分使用实机裁图。首屏播放器、编辑窗口、歌词交互和锁屏卡片为网页模拟。网页不连接本机播放器，不会修改系统设置。
- 维护锁屏文案时保留默认关闭、系统兼容性和解锁前可见范围。0.9.2 为首次上线该功能的版本，独立于当前发行版本。

## 玻璃与开合

`glass.js` 的着色器改编自 [liquid-glass-js PR #1 的 container.js](https://github.com/dashersw/liquid-glass-js/blob/83ac222371ed74c142f864f800a47cd197f72dc2/src/container.js)，文件头保留 MIT 许可。圆角与胶囊距离计算、边缘和转角折射、涟漪来自该实现。为贴合菜单栏，另加了顶部固定的开合轮廓。页面使用自己的 `glass-surface` 组件和原生按钮，共用一个 WebGL 上下文。

岛、歌词胶囊与按钮使用同一套半透明混合和边缘高光。默认用章节光晕生成反射纹理，叠在实时模糊的 CSS 背景上。通过 HTTP 加载壁纸后，桌面、歌词和锁屏改用壁纸对应位置的纹理，拖动和开合时更新折射。无需截取整页或加载外部脚本。实机截图保持原样。禁用 WebGL 时保留 CSS 模糊和高光。

歌词说明、玻璃选中态和常见问题共用 `--flow-time`（毫秒）和 `--flow-curve`。切换中再次点击可从当前进度继续。

首屏与播放控制共用弹簧。指针悬停在面板 300 毫秒后展开，移开 100 毫秒后收起。点按面板或分段按钮可直接切换。面板上沿固定，轮廓、封面、歌词和频谱共享同一个弹簧进度。与应用 IslandDesign.panel 一致，质量为 1，刚度为 220，阻尼为 24。改变方向时保留速度，系统开启减少动态效果后立即切换。

SVG 宽度为 1100 个单位，两张快照按原始像素对齐。更换快照时需同时检查 SVG 中的裁切坐标、封面位置和 script.js 的 drawPanel 函数。

## 素材

官网与仓库说明共用 `website/assets/`，部署时无需复制文件。

- `brand/` 包含原始应用图标和小尺寸版本。所有模拟曲目均使用应用图标。
- `screenshots/` 保存六张 WebP 预览，`screenshots/original/` 保存同名 PNG 原图，仅在放大时加载。中英文 README 直接引用预览。
- `demo/` 保存实机裁图，`focus-closed.png` 和 `focus-open.png` 为《开始懂了》的配对快照，保留实际专辑封面。`black.webp` 与 `glass.webp` 展示两种外观。`macos-arrow.webp` 用于手机端的指针演示。
- `wallpapers/` 保存生成的山湖壁纸和项目宣传素材中的花瓣壁纸。
- `players/` 保存兼容播放器图标。各品牌与专辑素材的权利归原权利人所有。

## 本地预览

将 `website/` 作为静态服务器根目录，通过 HTTP 预览。直接打开 `index.html` 时，使用与按钮相同的章节光晕纹理，避免本地文件访问限制。桌面端检查面板开合、歌词拖动与校时、锁屏联动和播放器切换。移动端检查四段动效、截图滑动与放大、跨断点切换和复制链接。两端均检查下载与 FAQ。系统开启减少动态效果时，页面停用过渡，演示默认暂停。

## Cloudflare Git 部署

Cloudflare Pages 仅保留正式项目 `iiisland`，连接 GitHub 仓库 `zplzmzmpl/iiisland-pub`，使用以下设置：

| 设置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 框架 | None |
| 根目录 | 仓库根目录 |
| 构建命令 | 留空 |
| 构建输出目录 | `website` |

提交并推送 `website/` 中的更新后，Cloudflare 自动部署，无需手动上传文件夹。可将构建监视路径限定为 `website/**`，避免仅更新宣传 README 时触发部署。

网站输出包含 `index.html`、`style.css`、`mobile.css`、`glass.js`、`script.js`、`mobile.js`、`404.html` 和 `assets/`；本目录 README 是维护文档。临时 TXT 验证文件只在本地保留，由 `.gitignore` 排除，不提交、不部署。

关闭 JavaScript 后仍可阅读说明、FAQ 和下载链接；遵循系统减少动态效果。无外部字体、统计脚本或第三方运行时。

样式表和脚本的链接带有文件 SHA-256 的前十位作为版本标记。更新这些文件时，同步更新 `index.html` 和 `404.html` 对应链接的 `?v=`，防止旧缓存与新版页面混用。

### 自动同步版本

公开 Release 发布后，GitHub Actions 读取 GitHub 当前标记为 latest 的正式版本，更新首页的版本号、构建号和对应的更新说明链接。只有内容变化时才提交首页，之后由现有 Cloudflare Pages Git 集成部署。发布页保存更新说明和校验文件，中英文安装指南直接引用发布页。

发布标签采用 `vX.Y.Z`，标题或正文首行采用 `iiisland X.Y.Z · build N`。工作流确认 arm64 DMG、对应 SHA-256 文件和 `appcast.xml` 都已上传，再更新首页。可从 Actions 页手动运行 **Sync website release**，重新同步当前正式版本。

## 正式域名

正式站点为 [iiisland.pages.dev](https://iiisland.pages.dev)。GitHub 仓库名为 `iiisland-pub`，Cloudflare Pages 项目名为 `iiisland`。
