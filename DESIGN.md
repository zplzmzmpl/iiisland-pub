---
name: iiisland
description: "音乐，在抬眼之间。用真实 Mac 画面展示播放控制、同步歌词与锁屏音乐卡片。"
colors:
  background: "#06060a"
  canvas: "#090b1a"
  text: "#f5f5f7"
  secondary: "#d3d5e5"
  blue: "#2084ff"
  violet: "#9658fd"
typography:
  display:
    fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(65px, 6.35vw, 100px)"
    fontWeight: 650
    lineHeight: 1.17
    letterSpacing: "-0.055em"
  headline:
    fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(40px, 4vw, 62px)"
    fontWeight: 600
    lineHeight: 1.22
    letterSpacing: "-0.045em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(17px, 1.4vw, 20px)"
    lineHeight: 1.75
rounded:
  frame: "32px"
  frame-mobile: "24px"
  pill: "999px"
spacing:
  section: "clamp(112px, 12vw, 190px)"
  section-mobile: "98px"
---

# iiisland 官网设计

让音乐成为 Mac 桌面体验的一部分。首屏把播放面板放回真实比例的桌面，让访客看见写作时如何抬眼读词、悬停切歌。第二屏用六张实机截图交代产品的实际外观。随后依次展示专注工作、同步歌词、锁屏、播放器兼容性、个性化和下载安装。

## 画面与材质

- 每屏聚焦一个使用场景。桌面端使用大幅画面与分栏说明，正文区域最大宽度为 1112px。
- 屏宽不超过 760px 时使用独立的移动端布局。浅色首屏展示写作时切歌，向下滚动可看实机截图、同步歌词、锁屏及外观对照。四个场景循环播放，玻璃材质分别映出花瓣与山湖壁纸。
- 深色背景配合各章节的柔和光晕。按钮、灵动岛和歌词胶囊共用透明玻璃材质，文字和图标始终放在折射层上方。
- 实机截图保留原始封面。无声演示使用应用图标，桌面、歌词与锁屏共享播放状态。

## 交互

移动端以观看为主。演示进入视野后自动播放，顶部可暂停。实机截图堆叠轮播，滑动或点按切换，点按中心卡片查看原图。手动浏览时停止自动轮播。

桌面端保留以下交互。

- 首屏收起高度与菜单栏对齐。展开时上沿固定，轮廓和封面使用同一弹簧进度。指针悬停可预览，点按可保持展开。
- 歌词胶囊可拖动、用方向键移动或复位。切换歌词模式时，选中态和说明文字一起移动。快速切换从当前画面继续。
- 保留键盘焦点提示和减少动态效果选项。禁用脚本时仍能阅读功能说明、打开截图、查看安装步骤和下载应用。

资源路径、动画参数、浏览器降级和发布流程见[网页维护说明](website/README.md)。
