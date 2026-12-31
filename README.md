<p align="center"><img src="website/assets/brand/app-icon.png" width="112" alt="iiisland 应用图标"></p>
<h1 align="center">iiisland</h1>
<p align="center">音乐，在抬眼之间。<br>把播放控制与同步歌词，留在 Mac 屏幕顶部。</p>
<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>
<p align="center"><a href="https://iiisland.pages.dev">访问官网</a> · <a href="https://github.com/zplzmzmpl/iiisland-pub/releases/latest">下载 Mac 版</a> · <a href="https://github.com/zplzmzmpl/iiisland-pub/issues">反馈问题</a></p>

## 实际界面

| 展开 | 收起 |
| --- | --- |
| ![展开的灵动岛，显示歌曲信息和播放控制](website/assets/screenshots/desktop-open.webp) | ![收起的灵动岛和左侧歌词胶囊](website/assets/screenshots/desktop-closed.webp) |

| 灵动岛 | 歌词 | 播放器 |
| --- | --- | --- |
| ![灵动岛](website/assets/screenshots/island-setting.webp) | ![歌词](website/assets/screenshots/lyrics-setting.webp) | ![播放器](website/assets/screenshots/players-setting.webp) |

![锁屏卡片设置与预览](website/assets/screenshots/lock-screen.webp)

[在官网试用](https://iiisland.pages.dev)。在模拟桌面展开或收起面板、切歌、调整进度，也可以打开「实机截图」查看 Mac 上的实际效果。试着拖动歌词胶囊、切换岛内歌词、按 100 毫秒逐曲校时，再到锁屏卡片接着控制同一首歌。网页仅作无声演示。

## 抬眼看歌词，伸手控音乐

不用来回切换播放器。iiisland 将封面、歌曲信息、播放控制和歌词放在屏幕顶部：收起时轻巧陪伴，悬停或点击即可展开。

- **跟上你正在听的。** 支持 Apple Music、Spotify、QQ 音乐与网易云音乐；自动跟随最近开始播放的来源，也可固定常用播放器。
- **选择歌词位置。** 默认使用灵动岛左侧的独立胶囊。在「歌词 → 显示位置」开启「无遮挡模式」，收起时歌词就会显示在封面与频谱之间，展开时回到播放器。空间不足时暂用胶囊。实体刘海可能挡住中央文字，建议在无刘海屏上使用。
- **逐字跟唱。** 在「歌词 → 显示位置」开启「卡拉OK模式」，灵动岛、歌词胶囊和锁屏卡片会逐字点亮歌词。默认关闭。没有可靠逐字时间时自动逐行显示。
- **切换显示器。** 「灵动岛 → 显示 → 所在显示器」默认使用内建屏，选「自动检测」优先使用外接屏。切屏时歌词跟随灵动岛，胶囊保留相对位置。开启「拖动歌词胶囊」后可在同一屏幕内移动，双击复位。
- **按歌曲校准时间。** 在「歌词 → 时间同步」直接输入偏移或按 100 毫秒微调。每个播放器分别记住每首歌的偏移，重启后依然有效。重置只影响当前歌曲。
- **调整文字颜色。** 灵动岛、歌词胶囊和锁屏卡片可分别使用黑色、白色或自定义六位 HEX 色码。灵动岛和锁屏卡片的玻璃底色与透明度也可单独设置。
- **锁屏时看歌词。** 在「设置 → 锁屏」中预览并开启「锁屏卡片」。此功能默认关闭，兼容性取决于 macOS 版本。开启后，任何人都能在解锁前看到封面、曲目信息和歌词，并使用可用的播放控件。
- **适合你的屏幕。** 分别调整收起和展开的宽高，并自定义展开内容的刘海预留高度。
- **挑选玻璃样式。** 灵动岛可选经典黑或液态玻璃。macOS 26 及以上可为灵动岛和歌词胶囊分别选用磨砂、流彩、水晶或清透。胶囊也有浅色和深色背景，支持 macOS 14 及以上。
- **随播放器启动。** 开启后，启动支持的播放器即可打开 iiisland。

## 播放器支持

| 播放器 | 歌曲、封面与歌词 | 播放、切歌与进度 | 音量、随机与循环 |
| --- | --- | --- | --- |
| Apple Music | 支持 | 支持 | 支持 |
| Spotify | 支持 | 支持 | 支持 |
| QQ 音乐 | 支持 | 取决于系统媒体焦点与可用能力 | 暂不支持 |
| 网易云音乐 | 支持 | 取决于系统媒体焦点与可用能力 | 暂不支持 |

歌词来自在线服务、可用的内嵌歌词与本地缓存；是否能取得歌词及同步精度取决于歌曲和来源。QQ 音乐与网易云音乐首次使用时，请先在播放器中播放歌曲。

从 1.0.1 之前的版本升级时，首次重播歌曲可能需要联网重新获取歌词。已保存的逐曲时间偏移和设置会保留。

在「设置 → 播放器 → 其他媒体」中开启「接入其他媒体应用」，即可显示浏览器或本地播放器通过系统提供的曲目信息。播放中的音乐客户端优先。缺图时会向系统请求一次封面。可用控件取决于来源和 macOS 版本。

另行开启「为其他音乐来源获取歌词」后，iiisland 会尝试识别曲目信息稳定的歌曲，可能向在线歌词服务发送歌名、歌手和时长。系统缺图时，可能下载高可信匹配结果中的专辑封面。部分视频可能被误识别。两个选项均默认关闭。

## 下载与安装

版本、构建号、发布日期和更新说明见 [最新正式发布](https://github.com/zplzmzmpl/iiisland-pub/releases/latest)。

要求 **Apple Silicon（arm64）Mac、macOS 14 或更高版本**。当前不提供 Intel 安装包；原生液态玻璃需要 macOS 26。

1. 在 [最新正式发布](https://github.com/zplzmzmpl/iiisland-pub/releases/latest) 下载 arm64 DMG。
2. 打开 DMG，将 `iiisland.app` 拖入旁边的 `Applications` 文件夹。
3. 从“应用程序”启动 iiisland，并在音乐播放器中播放一首歌。

从 0.8.35 起，可在「设置 → 关于」的「软件更新」行点击右侧图标检查更新。0.9.2 起「自动更新」默认开启，升级保留已有选择。悬停标题旁的问号可查看说明。开启后每天在后台检查一次可用更新，下载和安装由你确认。0.8.34 的「检查更新」按钮也在「关于」，0.8.28 至 0.8.33 的按钮位于设置页版本号旁。更早版本请先退出 iiisland，再用 DMG 中的应用替换。

**首次打开：** 当前安装包使用 ad-hoc 本地签名，未经 Developer ID 签名或 Apple 公证，macOS 可能阻止首次打开。首次连接 Apple Music 或 Spotify 时，系统可能请求自动化授权；QQ 音乐与网易云音乐的媒体读取不需要辅助功能或屏幕录制权限。

### 校验安装包

同时下载 DMG 与同名 `.sha256` 文件，在下载目录运行：

```sh
shasum -a 256 -c iiisland-*-arm64.dmg.sha256
```

各版本的 SHA-256 文件随安装包一起发布。[GitHub Releases](https://github.com/zplzmzmpl/iiisland-pub/releases)

## 反馈与致谢

请通过 [Issues](https://github.com/zplzmzmpl/iiisland-pub/issues) 提交问题，附上 macOS、iiisland 与播放器版本、复现步骤及必要截图。截图前请遮盖个人信息。

感谢 [boring.notch](https://github.com/TheBoredTeam/boring.notch)、[LyricsX](https://github.com/MxIris-LyricsX-Project/LyricsX) 及相关开源项目。组件来源与许可证见 [第三方致谢](NOTICE.md)。

本仓库用于产品介绍、使用说明、问题反馈、安装包发布与官网源码维护，不包含 macOS 应用源码。第三方组件的权利与许可证继续适用。

## 网页源码与自动部署

官网源码位于 [website/](website/)，使用纯静态 HTML、CSS 和 JavaScript。Cloudflare Pages 连接本仓库的 `main` 分支，构建输出目录为 `website`，无需构建命令。推送网页更新即可自动部署，具体设置见 [网页维护说明](website/README.md)。
