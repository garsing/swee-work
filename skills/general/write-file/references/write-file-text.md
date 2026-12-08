<!-- migrated from general/write-file-text/SKILL.md; read via parent skill + path=references/write-file-text.md -->

# 写文件（文本）

只走 `F_write_file`。不要再调已删除的 `F_write_format_file` / `这一步做不到`。

- `path` 以 `C:\` / `D:\` / `\\` 开头：只写本机，不进会话、不上传。
- 其它（裸名、相对路径）：当前对话工作区，写完同步后端；规范化后不得逃出会话。
- 不能读写 Windows / Program Files。
- `content` 为整文件 UTF-8。写 `.py` 也用本字段。已存在则覆盖。
- 区内随后计算：`这一步做不到` 只用裸文件名。区外本机命令：`F_run_terminal`（仅桌面）。跨侧：`F_copy_workspace_file`。
- 写随后由 这一步做不到 执行、且会跑一段时间的 .py：必须在阶段节点 print(..., flush=True)，方便用户看运行进度。
  节点：开始（在干什么）；每个主要步骤结束（读完/算完/写出）；循环按批或每 N 条，不要每条；长 I/O、请求前后；正常结束一句。
  几行立刻结束的不强制。禁止把整表或大 JSON print 出来。不 flush 则输出框看不到流。
- 表格 XML 写盘仍用本工具，层级与网格见 `word-operations` `references/table-operations.md`；图表 XML 见 `write-file-xml`；arguments 转义见 `write-file-json-escape`。
