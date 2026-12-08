# swee-work

在 DeepSeek Harness 里操作本机已经打开的 Word、WPS、Excel 和 PowerPoint。插件会自己拉起本机程序，不需要安装或打开易写桌面端。

只支持 Windows。本机需要已经安装 Word 或 WPS。

## 安装

```sh
dsh plugin --profile desktop add github:garsing/swee-work
```

装完后完全退出并重新打开 DeepSeek Harness。已经开着的会话不会看到新技能，请新开一个会话。

## 使用

工具名是 `F_*`。动手前先读对应技能；同一次任务里同一份技能读过一次即可，不要每次调用都再读。

渠道号只用来自 `F_list_open_channels` 的短号。没有打开的文档时先 `F_open_document`。
