<p align="center"><img src="website/assets/brand/app-icon.png" width="112" alt="iiisland app icon"></p>
<h1 align="center">iiisland</h1>
<p align="center">Your music, a glance away.<br>Playback controls and synced lyrics at the top of your Mac.</p>
<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>
<p align="center"><a href="https://iiisland.pages.dev">Website</a> · <a href="https://github.com/zplzmzmpl/iiisland-pub/releases/latest">Download for Mac</a> · <a href="https://github.com/zplzmzmpl/iiisland-pub/issues">Report an issue</a></p>

## App screenshots

| Expanded | Collapsed |
| --- | --- |
| ![Expanded island with track information and playback controls](website/assets/screenshots/desktop-open.webp) | ![Collapsed island with the lyrics capsule to its left](website/assets/screenshots/desktop-closed.webp) |

| Island | Lyrics | Player |
| --- | --- | --- |
| ![Island](website/assets/screenshots/island-setting.webp) | ![Lyrics](website/assets/screenshots/lyrics-setting.webp) | ![Player](website/assets/screenshots/players-setting.webp) |

![Lock Screen card settings and preview](website/assets/screenshots/lock-screen.webp)

[Try the website](https://iiisland.pages.dev). Expand the panel, switch tracks, seek, or open the Mac screenshots. Drag the lyric capsule, place lyrics inside the island, and adjust timing per song in 100 ms steps. The Lock Screen preview shares the same track and playback position. The demo is silent.

## Keep your music within reach

See the cover, check a lyric, or skip a track without switching windows. iiisland keeps your music at the top of the screen, compact while you work and ready to expand on hover or click.

- **Follow what is playing.** Works with Apple Music, Spotify, QQ Music and NetEase Cloud Music. Automatically follows the player that most recently started playback, or stays with a player you choose.
- **Choose where lyrics appear.** The default is a separate capsule to the left of the island. Enable Unobstructed Mode (无遮挡模式) under Lyrics → Display Position to show a line between the artwork and the visualizer. Lyrics move into the player when you expand the island. If space is tight, the capsule returns temporarily. A physical camera notch can obscure the text.
- **Sing along.** Turn on Karaoke Mode (卡拉OK模式) under Lyrics → Display Position to highlight words on the island, in the lyric capsule and on the Lock Screen card. It is off by default. Songs without reliable word timing still display line by line.
- **Choose a display.** Island → Display defaults to the built-in screen. Auto prefers an external display. Lyrics follow the island and the capsule keeps its relative position. Enable dragging to move the capsule within that screen. Double-click to reset its position.
- **Adjust timing per song.** Under Lyrics → Time Sync, enter an offset or adjust it in 100 ms steps. iiisland remembers each song’s offset separately for each player, even after a restart. Reset affects only the current song.
- **Customize text colors.** Choose black, white or a six-digit HEX color separately for the island, lyric capsule and Lock Screen card. The island and card also have separate glass tint and opacity settings.
- **See lyrics on the Lock Screen.** Preview and enable the card under Settings → Lock Screen. It is off by default and compatibility varies by macOS version. When enabled, anyone can see artwork, track details and lyrics and use available playback controls before unlocking the Mac.
- **Fit your screen.** Size the collapsed and expanded island separately and adjust the notch clearance above the expanded controls.
- **Choose your look.** Use classic black or native Liquid Glass for the island. On macOS 26 or later, choose Frosted, Iridescent, Crystal or Clear separately for the island and the capsule. Light and dark capsule backgrounds work on macOS 14 or later.
- **Launch with your player.** Enable the option to open iiisland when a supported music player starts.

## Player support

| Player | Track, artwork and lyrics | Playback, skipping and seeking | Volume, shuffle and repeat |
| --- | --- | --- | --- |
| Apple Music | Supported | Supported | Supported |
| Spotify | Supported | Supported | Supported |
| QQ Music | Supported | Depends on system media focus and available capabilities | Not yet supported |
| NetEase Cloud Music | Supported | Depends on system media focus and available capabilities | Not yet supported |

Lyrics use online services, available embedded lyrics and a local cache. Availability and sync accuracy vary by track and provider. Start a song in QQ Music or NetEase Cloud Music before connecting for the first time.

When upgrading from a version earlier than 1.0.1, the first replay of a song may need an internet connection to fetch lyrics again. Your settings and per-song timing adjustments are preserved.

Under Settings → Player → Other Media, enable other media apps to see tracks shared by browsers and local players through macOS. Supported music clients take priority while playing. If artwork is missing, iiisland asks macOS for it once. Controls depend on the source and macOS version.

You can separately enable lyrics for other music sources. Once track information has stabilized, iiisland may send the title, artist and duration to online lyrics services and download missing artwork from a high-confidence match. Some videos may be mistaken for songs. Both options are off by default.

## Download and install

See the version, build, publication date, and release notes on the [latest stable release](https://github.com/zplzmzmpl/iiisland-pub/releases/latest).

Requires an **Apple Silicon (arm64) Mac running macOS 14 or later**. An Intel installer is not currently available. Native Liquid Glass requires macOS 26.

1. Download the arm64 DMG from the [latest stable release](https://github.com/zplzmzmpl/iiisland-pub/releases/latest).
2. Open the DMG and drag `iiisland.app` into the adjacent `Applications` folder.
3. Launch iiisland from Applications and play a song in your music player.

In 0.8.35 or later, click the icon in the **Software Update** row under **Settings → About**. Starting with 0.9.2, **Auto Updates (自动更新)** is on by default. Upgrades preserve your choice. Hover over the question mark to learn about daily background checks. You confirm downloads and installation. In 0.8.34, the **Check for Updates** button is also under **About**. In 0.8.28 through 0.8.33, it is beside the version number in Settings. For earlier versions, quit iiisland and replace it with the app from the DMG.

**First launch:** The installer uses an ad-hoc local signature and has not been Developer ID signed or notarized by Apple. macOS may block the first launch. Apple Music or Spotify may request Automation permission on first connection. Reading media information from QQ Music and NetEase Cloud Music does not require Accessibility or Screen Recording permission.

### Verify the download

Download both the DMG and its matching `.sha256` file, then run this in the download directory:

```sh
shasum -a 256 -c iiisland-*-arm64.dmg.sha256
```

Each installer has a matching SHA-256 file. [GitHub Releases](https://github.com/zplzmzmpl/iiisland-pub/releases)

## Feedback and acknowledgements

Use [Issues](https://github.com/zplzmzmpl/iiisland-pub/issues) to report problems. Include your macOS, iiisland and player versions, reproduction steps and relevant screenshots. Hide personal information before sharing screenshots.

Built on work from [boring.notch](https://github.com/TheBoredTeam/boring.notch), [LyricsX](https://github.com/MxIris-LyricsX-Project/LyricsX) and related open-source projects. See [third-party notices](NOTICE.md) for component origins and licenses.

This repository contains product information, usage documentation, issue tracking, downloadable releases and the website source. The macOS application source is not included. Third-party rights and license terms continue to apply.

## Website source and automatic deployment

The website source lives in [website/](website/) and uses plain HTML, CSS and JavaScript. Cloudflare Pages connects to this repository's `main` branch with `website` as the build output directory and no build command. Pushing website changes triggers an automatic deployment. See the [website maintenance guide](website/README.md) for configuration details.
