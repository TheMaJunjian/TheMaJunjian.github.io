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

[直接开玩](https://themajunjian.github.io/play/chamber-siege/) · [Play in English](https://themajunjian.github.io/play/chamber-siege/?lang=en) · [挑战高塔](https://themajunjian.github.io/play/chamber-siege/#level-7) · [无尽塔（需解锁）](https://themajunjian.github.io/play/chamber-siege/#endless)

炮手别贪，再弹就炸！主线共 24 关，圣诞和新春各有三场接力挑战。点地球图标可在简体中文、繁體中文、English、日本語、한국어之间切换。英文作品卡和附加入口使用 `urlEn` 打开英语版。

游戏仅在个人站展示。卡片信息放在 [project.json](./play/chamber-siege/project.json)，构建首页时合并。作品广场会读取仓库和站点的 `portfolio.json`，两处都保留原有清单。

工坊出现红点时，按「装配 → 带点的分类」找到新板，点一下板卡即可查看，无须装备。拼仓和强化共用已读状态。补给箱亮点时，进入领取当天的免费炮弹。

在「工坊 → 炮台」用齿轮把弹仓升至 32 级，或免费切换到较小容量。19 种反射板都能升到 8 级。三级起，减法板降低碰撞升温，除法板降低飞行升温。

新玩家默认使用轻量画面。在「暂停 → 设置」里选「高清画面」并继续游戏，亮线会从左向右扫过战场。线右侧保留切换前的画面，扫过的区域显示高清。设备会记住选择。可用[轻量预览](https://themajunjian.github.io/play/chamber-siege/?art=drawn)或[高清预览](https://themajunjian.github.io/play/chamber-siege/?art=full)直接查看两种效果。

`play/chamber-siege/index.html` 自带简体中文和可直接操作的轻量战场。同一个 HTML 请求先提供主线战斗，再补齐工坊、擂台、复盘和节日角色。其他语言使用 `data-words` 中的词表文件，缩略图和高清图片按需读取。图片缺失时仍可继续游玩。更新时一起复制入口、对应的 `words-*.js` 和 `data-hd-art` 列出的 WebP。构建会核对词表的内容摘要。

只看首页不会下载游戏。打开游戏详情，或把鼠标、键盘焦点停在「直接开玩」时，支持预取的浏览器可先取一次对应语言的 HTML。此时不执行游戏，也不加载高清图片或词表。浏览器报告省流量、慢速网络或离线时跳过。发布前分别试射第一关、攻塔篇、无尽塔和英文入口。游戏进度保存在玩家使用的浏览器中。封面 `media/chamber-siege.jpg` 是第一关穿过星晶时的实机画面。游戏使用了 AI 辅助编程和绘制美术，文件中保留了 Matter.js 和 fzstd 的 MIT 许可。

## 素材

圣诞封面来自 [Astra 的圣诞礼物](https://github.com/AstraNorthPole/astra-santa)。漫画封面与三本样书的封面来自 [星页邮局](https://github.com/TheMaJunjian/starpage-post) 和 [白龙娘漫画](https://github.com/TheMaJunjian/astra-after-hours-comic)。

[环序](https://github.com/TheMaJunjian/CycleOrder)、[天道酬勤](https://github.com/TheMaJunjian/TianDaoChouQin) 和 [公论](https://github.com/TheMaJunjian/public-opinion) 的界面截图使用示例数据。[作品广场](https://github.com/TheMaJunjian/portfolio-gallery) 的封面取自广场载入本页清单后的创作者视图。截图可在详情中放大查看。更换截图时，请同步检查 `src/view.mjs` 中的图片说明和 `src/style.css` 中的取景位置。复用站点时，请更换为自己的文字、标识与图片。
