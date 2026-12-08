---
name: document-polish
description: 当用户要求进行文档润色的时候
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

**渠道前提**：`channel_id` 只用 `F_list_open_channels` 返回的短号，不要编造。没有打开的渠道时先 `F_open_document`。

第一步读取文档：调用F_get_document_content读取文档。正常返回 display 原文，样式如下：
[AAAKE-start]三、取得的成果和效果\r[AAAKE-end]<table id="uaC7ONS/" description="表格uaC7ONS/，第1行，第1列，第1部分"><tr><td><image src="47583b8f22/image_7.emf" />\r[AAAKF-start]根据任务书预期课程建设成果，列出建设中取得的各项教学成果。\r[AAAKF-end][AAAKG-start]（一）取得的效果\r[AAAKG-end][AAAKH-start]1. 思政议题驱动下学生对技术与社会等问题有了更深的思考\r[AAAKH-end][AAAKI-start]通过将课程思政和课程知识体系融合、总结思政案例、录制微视频，运用小组讨论、课堂辩论等多种教学方式。[AAAKI-end][AAAKJ-start]图6，学生在课程平台上对于技术对人类带来的变革等方面的议题进行了深入讨论。\r[AAAKJ-end]<image src="47583b8f22/image_8.png" />\r[AAAKK-start]图6. 学生对“大模型的出现是否不需要学习技术”这一议题进行了讨论\r[AAAKK-end]</td></tr></table>


其中像[AAAKE-start]中的AAAKE代表句子的编号，主要用于操作句子的，例如替换、插入和删除，[AAAKE-start]和[AAAKE-end]包裹的是句子的内容。
而像<table id="CHsMSZ32">这种标签是为了表示文档中存在表格，润色文章的时候不能修改文档中的表格结构，只能修改表格的内容，也就是标签是不能更改的
文档过大（readText 超过阈值）时工具会失败并报文档太大，向用户说明即可，不要再找分块工具。

第二步定格式再改字（见 **`document-format`**）：
1. 需要抄稿内样式时：`F_get_format_context` **只抽代表段**（无邻居）；禁止对润色范围内每个 P_ 各打一次
2. 短句：`F_process_document_actions`，字符串 insert/new 须 **detail.format.char_format**；换样式用一条分片数组每片 format。同锚不要多条 insert。不要先插再逐条套格式
3. 长段替换：`F_replace_document_from_file`（**须带 format**）
4. 长段插入：`F_insert_document_from_file`（**须带 format**）
5. 稿内无正文可抄、或抽样已够：显式默认 `{"char_format":{"font_name":"宋体","font_size":12,"is_bold":false}}`
6. delete 不需要 format

第三步：写完即停。一段或整篇写完都禁止视觉校验。不要截图看稿，不要判断叠字、出界、疏密、标题醒不醒目，不要因此再改一版。
**禁止**省略 format 指望客户端自动 inherit 或 Body 兜底。

