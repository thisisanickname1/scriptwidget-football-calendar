# Football Widgets for ScriptWidget · ScriptWidget 足球小组件

[English](#english) | [中文](#中文)

<a id="中文"></a>
## 中文

为 [ScriptWidget](https://scriptwidget.app) 制作的足球赛程小组件（跨平台 beta），显示下一场比赛和月历，**不显示比分**，适合赛后看重播、不想被剧透的球迷。

数据来自 ESPN 公开的赛程接口，无需 API 密钥；队徽来自 ESPN CDN。

### 安装包

| 安装包 | 球队 / 模式 | 默认配置 | 源码 |
| --- | --- | --- | --- |
| `packages/Football-Barcelona-v0.1.5.swt` | 巴塞罗那 FC Barcelona | 下一场，BOTH 双时区 | `src/barcelona/` |
| `packages/Football-PSG-v0.1.5.swt` | 巴黎圣日耳曼 PSG | 下一场，BOTH 双时区 | `src/psg/` |
| `packages/Football-Spain-v0.1.5.swt` | 西班牙 Spain | 下一场，BOTH 双时区 | `src/spain/` |
| `packages/Football-France-v0.1.5.swt` | 法国 France | 下一场，BOTH 双时区 | `src/france/` |
| `packages/Football-Real-Sociedad-v0.1.5.swt` | 皇家社会 Real Sociedad | 下一场，BOTH 双时区 | `src/real-sociedad/` |
| `packages/Football-Calendar-v0.1.5.swt` | 四队月历（ALL） | 月历，我的时间 | `src/calendar/` |

六个安装包共用同一份核心逻辑（`main.jsx`，每个包约 90 行），差别只在默认球队 / 模式；皇家社会包的球队列表多一个皇家社会（RSO，ESPN 编号 89），其余包的球队列表为巴塞罗那、巴黎、西班牙、法国四支。每个 `.swt` 都是一个 ZIP，内含 `widget.json`（元数据）和 `main.jsx`（源码），`src/` 里的文件与安装包内文件逐字节一致。

### 功能

- **下一场（NEXT）**：显示联赛名、主客队队徽与队名、开球日期时间、倒计时，支持小、中、大三种尺寸。
- **月历（CALENDAR）**：按月显示有比赛的日期，日期下方用球队颜色的小横条标记，ALL 模式中号和大号底部有「彩色短横线 + 球队英文缩写」的图例；大号还会列出本月接下来的比赛。
- **双时区（BOTH）**：同时显示「我的时间」和比赛举办地时间，分别标注 `MY TIME` / `VENUE TIME`。举办地时区按 ESPN 场馆信息推断，推断不到时再查比赛详情补查；实在拿不到就明确显示 `Unavailable`，**不会把 UTC 冒充成当地时间**。
- **开球时间待定**显示 `TBD`；比赛延期 / 取消会被过滤掉。
- **主题**：跟随系统深浅色，也可强制浅色 / 深色。
- **缓存**：赛程缓存 45 分钟，断网时最多用 7 天内的旧数据兜底。

### 安装方法（iPhone）

1. 在 App Store 安装 ScriptWidget。
2. 从本仓库的 [v0.1.5 Release](../../releases/tag/v0.1.5) 下载对应球队的 `.swt` 安装包（也在 `packages/` 目录里）。
3. 用 AirDrop、iCloud Drive 或邮件把 `.swt` 发到 iPhone，打开文件，点「分享」，选择 ScriptWidget 导入。
4. 导入时确认信息，并允许它访问网络（它需要联网从 ESPN 拉赛程）。
5. 长按主屏幕，点「编辑」→「添加小组件」，选择 ScriptWidget 和需要的尺寸。
6. 点一下新加的小组件（或长按选「编辑小组件」），选择刚导入的脚本。只导入不放到主屏幕是不会显示的。

### 配置（小组件参数）

在小组件设置里填「小组件参数」，用分号分隔，例如：

```
PSG;TIME=BOTH;TZ=DEVICE;THEME=AUTO
ALL;MODE=CALENDAR;MONTH=0;TIME=MY
RSO;TIME=LOCAL;NAME=SHORT;COUNTDOWN=OFF
```

| 参数 | 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `TEAM` | `FCB` `PSG` `ESP` `FRA` `RSO` `ALL` | 各包默认球队（月历包为 `ALL`） | 直接写球队缩写也可以，如 `PSG`；`ALL` 只在月历模式有意义。`RSO` 只在皇家社会包里有效 |
| `MODE` | `NEXT` `CALENDAR` | `NEXT`（月历包为 `CALENDAR`） | 下一场 / 月历 |
| `TIME` | `MY` `LOCAL` `BOTH` | `BOTH`（月历包为 `MY`） | 我的时间 / 举办地时间 / 双时区。月历模式下 `BOTH` 会自动按 `MY` 处理 |
| `TZ` | `DEVICE` 或 IANA 时区，如 `Asia/Shanghai` | `DEVICE` | 「我的时间」用的时区；填 `DEVICE` 即跟随设备 |
| `THEME` | `AUTO` `LIGHT` `DARK` | `AUTO` | 跟随系统 / 强制浅色 / 强制深色 |
| `MONTH` | `0` `1` | `0` | 月历模式：`0` 本月，`1` 下月 |
| `NAME` | `FULL` `SHORT` | `FULL` | 中 / 大尺寸上球队名显示全名还是缩写（小尺寸固定显示缩写） |
| `COUNTDOWN` | `ON` `OFF` | `ON` | 中 / 大尺寸底部是否显示开球倒计时 |

### 数据来源

- 赛程与比赛详情：ESPN 站点 API，`https://site.api.espn.com/apis/site/v2/sports/soccer/all/`（球队赛程 `teams/{id}/schedule`，比赛详情 `summary?event={id}`），无需密钥。
- 队徽：ESPN CDN，`https://a.espncdn.com/`，按尺寸请求裁剪后的图片。
- ESPN 球队编号：巴塞罗那 83、巴黎圣日耳曼 160、西班牙 164、法国 478、皇家社会 89。

已知情况：ESPN 有时不返回场馆信息，例如 2027 年 3 月 25 日西班牙对法国（欧国联四分之一决赛首回合，event 401936104）的赛程和详情里都没有场馆字段。这一场按西班牙足协和 UEFA 已确认的举办地单独补充：梅斯塔利亚球场，瓦伦西亚，`Europe/Madrid`，当地 20:45；补充映射只按比赛编号加开球时间匹配，不按主队国籍猜时区。次回合（2027 年 3 月 28 日，法国主场）举办地未确认，仍显示 `Unavailable`。

### 仓库结构

```
packages/                  6 个 .swt 安装包（Release 附件同款）
src/barcelona/             巴塞罗那包源码：widget.json + main.jsx
src/psg/                   巴黎圣日耳曼包源码
src/spain/                 西班牙包源码
src/france/                法国包源码
src/real-sociedad/         皇家社会包源码
src/calendar/              四队月历包源码
```

源码未做任何修改，直接取自 v0.1.5 安装包。重新打包时把 `widget.json` 和 `main.jsx` 放在 ZIP 根目录，改扩展名为 `.swt` 即可。

### 隐私与安全

安装包里不含任何私人凭证、密钥、Token 或个人信息，只访问上面列出的两个 ESPN 域名（见各包 `widget.json` 的 `networkDomains`），权限只有网络和本地存储。`.swt` 的 widget ID 里包含的用户名 `thisisanickname1` 是公开的 GitHub 用户名。

### 许可

MIT License，见 [LICENSE](LICENSE)。本项目与 ESPN、各俱乐部及 ScriptWidget 官方无关，队名、队徽与赛程数据的权利归各自所有者所有。

---

<a id="english"></a>
## English

Football schedule widgets for [ScriptWidget](https://scriptwidget.app) (cross-platform beta). They show the next match and a monthly calendar, with **no scores**, for fans who watch replays and want to avoid spoilers.

Data comes from ESPN's public schedule API; no API key is needed. Crests come from ESPN's CDN.

### Packages

| Package | Team / mode | Default | Source |
| --- | --- | --- | --- |
| `packages/Football-Barcelona-v0.1.5.swt` | FC Barcelona | Next match, BOTH | `src/barcelona/` |
| `packages/Football-PSG-v0.1.5.swt` | Paris Saint-Germain | Next match, BOTH | `src/psg/` |
| `packages/Football-Spain-v0.1.5.swt` | Spain | Next match, BOTH | `src/spain/` |
| `packages/Football-France-v0.1.5.swt` | France | Next match, BOTH | `src/france/` |
| `packages/Football-Real-Sociedad-v0.1.5.swt` | Real Sociedad | Next match, BOTH | `src/real-sociedad/` |
| `packages/Football-Calendar-v0.1.5.swt` | Four-team calendar (ALL) | Calendar, my time | `src/calendar/` |

All six packages share the same core logic (`main.jsx`, about 90 lines each); they differ only in the default team / mode. The Real Sociedad package also lists Real Sociedad (RSO, ESPN id 89) as a fifth team; the other packages list four teams (FC Barcelona, PSG, Spain, France). Each `.swt` is a ZIP containing `widget.json` (metadata) and `main.jsx` (source); the files under `src/` are byte-identical to the ones inside the packages.

### Features

- **Next match (NEXT)**: league name, home/away crests and names, kick-off date and time, and a countdown, in small, medium and large sizes.
- **Calendar (CALENDAR)**: match days in a month, marked with a small bar in the team's colour. In ALL mode, medium and large sizes show a legend at the bottom ("coloured short dash + team abbreviation"); the large size also lists the month's upcoming matches.
- **Dual time zones (BOTH)**: shows both "my time" and the venue's local time, labelled `MY TIME` / `VENUE TIME`. The venue time zone is inferred from ESPN's venue data, falling back to the match-detail endpoint; if it still cannot be determined, the widget clearly shows `Unavailable` and **never presents UTC as local time**.
- Kick-offs with no confirmed time show `TBD`; postponed / cancelled matches are filtered out.
- **Theme**: follows the system appearance, or can be forced to light / dark.
- **Cache**: the schedule is cached for 45 minutes, with up to 7-day-old data as an offline fallback.

### Install (iPhone)

1. Install ScriptWidget from the App Store.
2. Download the `.swt` for your team from the [v0.1.5 Release](../../releases/tag/v0.1.5) (the same files are in `packages/`).
3. Send the `.swt` to your iPhone via AirDrop, iCloud Drive or email, open it, tap Share, and choose ScriptWidget to import it.
4. Review the import and allow network access (it needs to fetch schedules from ESPN).
5. Touch and hold the Home Screen, tap Edit, then Add Widget, and pick ScriptWidget in the size you want.
6. Tap the new widget (or touch and hold it and choose Edit Widget) and select the imported script. Importing alone does not put it on the Home Screen.

### Configuration (widget parameter)

Set the widget parameter in the widget's settings, separated by semicolons, for example:

```
PSG;TIME=BOTH;TZ=DEVICE;THEME=AUTO
ALL;MODE=CALENDAR;MONTH=0;TIME=MY
RSO;TIME=LOCAL;NAME=SHORT;COUNTDOWN=OFF
```

| Parameter | Values | Default | Notes |
| --- | --- | --- | --- |
| `TEAM` | `FCB` `PSG` `ESP` `FRA` `RSO` `ALL` | Each package's team (`ALL` for the calendar package) | A bare abbreviation such as `PSG` also works; `ALL` is only meaningful in calendar mode. `RSO` only works in the Real Sociedad package |
| `MODE` | `NEXT` `CALENDAR` | `NEXT` (`CALENDAR` for the calendar package) | Next match / calendar |
| `TIME` | `MY` `LOCAL` `BOTH` | `BOTH` (`MY` for the calendar package) | My time / venue time / both. In calendar mode `BOTH` is treated as `MY` |
| `TZ` | `DEVICE` or an IANA zone, e.g. `Asia/Shanghai` | `DEVICE` | The time zone used for "my time"; `DEVICE` follows the device |
| `THEME` | `AUTO` `LIGHT` `DARK` | `AUTO` | Follow the system / force light / force dark |
| `MONTH` | `0` `1` | `0` | Calendar mode: `0` this month, `1` next month |
| `NAME` | `FULL` `SHORT` | `FULL` | Full team names or abbreviations on medium / large sizes (small always shows abbreviations) |
| `COUNTDOWN` | `ON` `OFF` | `ON` | Whether the medium / large footer shows a kick-off countdown |

### Data sources

- Schedules and match details: ESPN site API, `https://site.api.espn.com/apis/site/v2/sports/soccer/all/` (team schedules at `teams/{id}/schedule`, match details at `summary?event={id}`), no key required.
- Crests: ESPN CDN, `https://a.espncdn.com/`, requested cropped to the widget's size.
- ESPN team ids: FC Barcelona 83, PSG 160, Spain 164, France 478, Real Sociedad 89.

Known case: ESPN sometimes returns no venue information. For example, Spain vs France on 2027-03-25 (UEFA Nations League quarter-final, 1st leg, event 401936104) has no venue field in either the schedule or the detail response. That match is supplemented from its confirmed venue: Estadio de Mestalla, Valencia, `Europe/Madrid`, 20:45 local, matched by event id plus kick-off time only, never guessed from the home team's nationality. The 2nd leg (2027-03-28, France at home) has no confirmed venue and still shows `Unavailable`.

### Repository layout

```
packages/                  The 6 .swt installers (same files as the Release assets)
src/barcelona/             Barcelona package source: widget.json + main.jsx
src/psg/                   PSG package source
src/spain/                 Spain package source
src/france/                France package source
src/real-sociedad/         Real Sociedad package source
src/calendar/              Four-team calendar package source
```

The source is unmodified, taken verbatim from the v0.1.5 packages. To repackage, ZIP `widget.json` and `main.jsx` at the archive root and rename the extension to `.swt`.

### Privacy & security

The packages contain no private credentials, keys, tokens or personal information. They only contact the two ESPN domains listed above (see `networkDomains` in each `widget.json`), with network and local-storage permissions only. The username `thisisanickname1` in the widget ids is a public GitHub username.

### License

MIT License, see [LICENSE](LICENSE). This project is not affiliated with ESPN, the clubs, or ScriptWidget. Team names, crests and schedule data belong to their respective owners.
