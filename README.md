# Four Pillars · 八字明盘

Explore the Chinese calendar and solar time.

**[Try online · 在线体验](https://huggingface.co/spaces/shengtenghou4/pillar-calendar)** · [Download · 离线包](https://github.com/shengtenghou4-star/pillar-calendar/releases/download/v1.0.0-rc.2/pillar-calendar-v1.0.0-rc.2.zip) · [Feedback](https://github.com/shengtenghou4-star/pillar-calendar/issues)

从公历日期和当地时间计算四柱、农历与十年周期。

![Four Pillars](preview.jpg)

## 快速开始

解压后用近期桌面版 Edge 或 Chrome 打开 `index.html`，可离线使用。

日期范围 1901–2099。手动填写当时实际 UTC 偏移。真太阳时选择东正西负的经度。可切换 23 点或零点换日。农历标签按输入公历日换算，干支采用校正后的时刻。

## 适用范围

示例为 2000-01-01 12:00。五行仅计四干四支，起运年月为近似值。只作传统文化参考。JSON 含四柱和起运年月，可能反推日期，请妥善保存。无账号、命例库或模型调用。

## 数据与统计

主界面可选简体中文、繁體中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский 和 العربية。浏览器会记住语言选择。

使用统计默认关闭。开启后仅在当前浏览器按 UTC 日汇总近 30 天的打开、主要操作和业务导出次数。开启当次计为一次打开。统计导出的 JSON 只有产品标识、格式版本和三个合计数。停用会清除统计。页面不上传输入或计数。清理浏览器数据、限制本地存储或更改文件路径可能使统计不可用。

## Quick start

Enter a Gregorian date (1901–2099), local time and the effective UTC offset. Optional solar correction uses signed longitude. Switch day conventions and inspect the chart. Cultural reference only. Exported cycles could reveal date information.

Open `index.html` offline in a recent desktop browser. Optional usage counts stay in local storage. Disable to erase them. Usage export contains aggregate counts only.

## Rebuild

Run `python build.py` with Python 3.10+ in this directory. The standard library is sufficient. Edit `ui.js`, `style.css` and `locale.txt` in the source folder before rebuilding. The HTML includes all runtime resources.


## License · 许可

[MIT](LICENSE) · v1.0.0-rc.2
