---
name: write-file
description: >-
  写文件专册入口。F_write_file 按场景再读 references。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# 写文件

整文件写入只走 `F_write_file`。先读本主文，再按场景读附录（不要一次读三本）：

| 场景 | path |
|------|------|
| 普通文本 / 脚本 | `references/write-file-text.md` |
| TableConfig 建表 | `word-operations` → `references/table-operations.md`（骨架与层级只在那份） |
| ChartConfig / XML 语法 | `references/write-file-xml.md` |
| JSON arguments 转义 | `references/write-file-json-escape.md` |

读法：`调用 skill 工具，name 为 write-file，再按其资源根读取 references/…`。
