# TheMaJunjian 的作品集

[打开作品集](https://themajunjian.github.io/) · [广场同步清单](https://themajunjian.github.io/portfolio.json) · [作品广场](https://themajunjian.github.io/portfolio-gallery/) · [制作自己的作品集](https://themajunjian.github.io/portfolio-gallery/#join)

这里收录了白龙娘 Astra 的漫画与圣诞礼物、碰碰炮、星页邮局、环序、天道酬勤、公论、个人平台数据导出和作品广场。每件作品都提供使用入口，部分作品需要 AI、账号或本地安装。

## 更新作品

1. 个人站与作品广场同步展示的条目，编辑根目录的 [portfolio.json](./portfolio.json)。用 `author.featured` 指定首页推荐。新条目需要稳定的 `id`、`title`、`summary`、`kind`、`action` 和 `url`。主链接应直接指向读者可以使用的页面。
2. 封面放入 `media/`，支持 JPG、PNG、WebP，每张不超过 3 MiB。使用有权公开的文件。技术仓库地址 `repo` 可以留空。
3. 运行 `node --test tests/*.test.mjs` 和 `node build.mjs`，打开 `dist/index.html` 检查。需要 Node.js 22 或更新版本，不需要安装依赖。
4. 推送到 `main` 后，GitHub Actions 检查清单、构建并发布到 Pages。没有数据库、访客登录或分析脚本。

## 清单约定

- `version` 为 1。`author.id` 使用 GitHub 用户名的小写形式，`author.site` 是个人作品集网址。
- `kind` 可填 `read`、`play`、`tool`、`discuss`、`other`。使用门槛 `access` 可填 `web`、`ai`、`login` 或 `install`。
- 推荐给访客的下一件作品放在 `related` 数组，用同一清单中的作品 ID 引用。移除作品时一并处理相关引用。
- `titleEn`、`summaryEn`、`detailsEn`、`actionEn` 和 `urlEn` 是可选的英语版本。缺失时沿用原内容。界面提供中英切换，目标网站的语言由各作品决定。
- 只填可公开、无个人访问凭据的 HTTPS 地址。不要把个人信件、私人礼物、账号资料或尚未公开的项目放到这里。

## 碰碰炮

[在 itch.io 免费玩 · Bounce Bounce Boom!](https://astranorthpole.itch.io/bounce-bounce-boom) · [用 TapTap App 试玩](https://www.taptap.cn/app/1199487) · [TapTap Play 网页版](https://play.taptap.com/g/r2q9yb-bounce-bounce-boom)

炮手别贪，再弹就炸！拖动金球，松手起球。转动外圈让炮口接住金球，同时瞄准城堡。闯过 24 关，收集反射板，自由拼仓，挑战无尽塔。圣诞和新春各有三场接力挑战。点地球图标可切换简体中文、繁體中文、English、日本語、한국어。

中英文作品卡的主按钮和复制链接指向 itch.io 网页版。详情页另有 TapTap App 手机试玩和 TapTap Play 网页版。三个平台分别保存进度。原站与 itch.io 之间可手动迁移，两款 TapTap 版本均使用各自的存档。浏览作品集时不会预取游戏。个人站从 [project.json](./play/chamber-siege/project.json) 加入卡片，作品广场读取的 `portfolio.json` 保持独立。

工坊出现红点时，按「装配 → 带点的分类」找到新板，点一下板卡即可查看，无须装备。拼仓和强化共用已读状态。补给箱亮点时，进入领取当天的免费炮弹。

在「工坊 → 炮台」用齿轮把弹仓升至 32 级，或免费切换到较小容量。19 种反射板都能升到 8 级。三级起，减法板降低碰撞升温，除法板降低飞行升温。

新玩家默认使用轻量画面。在「暂停 → 设置」里选「高清画面」并继续游戏，亮线会从左向右扫过战场。线右侧保留切换前的画面，扫过的区域显示高清。设备会记住选择。

原书签继续可用。在原浏览器打开个人站游戏会自动读取旧进度，并在升级前备份。自 v0.20.2 起，两个入口都更新到兼容版本后，可在「暂停 → 存档」中导出和导入单机进度，核对后再替换。两个站点分别保存，重要进度建议另存文件。构建会一并发布 `play/chamber-siege/index.html`、对应的 `words-*.js` 和 `data-hd-art` 列出的 WebP。

封面 `media/chamber-siege.jpg` 是第一关穿过星晶时的实机画面。游戏使用了 AI 辅助编程和绘制美术，文件中保留了 Matter.js 和 fzstd 的 MIT 许可。

## 素材

圣诞封面来自 [Astra 的圣诞礼物](https://github.com/AstraNorthPole/astra-santa)。漫画封面与三本样书的封面来自 [星页邮局](https://github.com/TheMaJunjian/starpage-post) 和 [白龙娘漫画](https://github.com/TheMaJunjian/astra-after-hours-comic)。

[环序](https://github.com/TheMaJunjian/CycleOrder)、[天道酬勤](https://github.com/TheMaJunjian/TianDaoChouQin) 和 [公论](https://github.com/TheMaJunjian/public-opinion) 的界面截图使用示例数据。[作品广场](https://github.com/TheMaJunjian/portfolio-gallery) 的封面取自广场载入本页清单后的创作者视图。截图可在详情中放大查看。更换截图时，请同步检查 `src/view.mjs` 中的图片说明和 `src/style.css` 中的取景位置。复用站点时，请更换为自己的文字、标识与图片。
