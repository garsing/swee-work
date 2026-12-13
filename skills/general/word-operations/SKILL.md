---
name: word-operations
description: >-
  Word/WPS 改稿、表、图、润色、版式。对上此类任务先读本文件。已打开的稿只用本族工具，不要解压文件或用终端、Python 读写。 改的是本机已经打开的 Word、WPS、Excel、PowerPoint 窗口，用 F_*。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# Word / WPS 操作

改文字、表、图、润色、页边距时先读本文件，再调本族工具。不要一次连读多个 L2。

已打开的文字稿只走本族工具读和写。终端、读文件、写文件留给工作区里的脚本、CSV 和图片。不要打开、解压或改写 doc、docx，不要读 `word/document.xml`、`word/styles.xml`，不要用 Python 库读写这份稿，也不要据此抄字体或填表。字体和字号向 `F_get_format_context` 或 `F_document_style` 要。几何码不能抽格式时用默认宋体/12。

## 改字（必须）

1. 先 `F_get_document_content` 读编码。空文档禁止锚空段。空文档 / 要插在正文最前：`target: {"position":"start"}`。不要省略 target 碰运气，不要请用户移光标。首写可抄 JSON 见 skill `document-format`。
   表内第一段和末段在 `[P_… start]` 后带 `[in_table=T_xxx]`（旁标，不是编码、不是入参）。第一段表示这里在表内，无法在表外插入文字。要插在表后用 `target.table`，不要锚末段；嵌套表的表后仍在父单元格内。要接在该段后仍用 `paragraph_codes`，可加 `text`。段中有图或图表时，空隙码是 `P_xxxxx_a`、`_b`，用完 `z` 之后是 `#1`。display 里没有光杆就不要传光杆。只改这一截就传对应切码，Range 不含图。
2. replace / insert 前读 skill `document-format`。调用时必须带 `format`。`<autonum v="…"/>` 是 Word 自动编号或项目符号，`v` 是窗口上的标记，不是正文。改字时不要抄这枚标记，也不要在正文里另写一套序号。要取消这段的自动编号，对这段调用 `F_apply_paragraph_format`，`list.kind` 为 `none`。没有这枚标记、正文里自己出现的 `1.` 是手打的字。`F_get_format_context` **一次 items 抽需要抄的样式**（少量代表段），禁止全文逐段各调；同类复用，空稿/已够用则默认宋体/12。抄样式**默认不要带 `background_color`**。客户端给新字打标记：缺省或 `automatic` 时 `highlight_color_index` 设为 `wdYellow`；只有具体 `background_color` 才写成该字符底纹。多段写入：同一落点用**一条** `insert`/`new`（分段 `\r`；换样式则 `insert` 为 `{text,format}[]`，每片必带 format）。不同落点才一次调用多条动作。不要对同一 `paragraph_codes` 写多条 insert。不要先插再逐条 `F_apply_document_format`。insert/replace 须看前后文：新内容应自成一段或后面原文应从新段起时，在 `insert`/`new`（或 from_file 的 txt）末尾加 `\r`（工具不自动补）；同一段内续写则不要加。
3. 从文件插入/替换同样先读 `document-format`。
4. 润色流程见 skill `document-polish`。做目录先读 skill `document-toc`。格式迁移见本族 `references/document-format-transfer.md`。一段或整篇写完后禁止视觉校验，不要截图看文字稿，不要为了页面效果再改一版。
5. `F_process_document_actions`、`F_insert_document_from_file`、`F_replace_document_from_file` 写入成功后，对用户的回复要照回包 `message` 说明新字标记（从文件看 `process_result.message`）。写明哪个属性设成了哪种颜色，并说明这是给用户标出新修改的文字，不用去除。不要把它当成异常格式，不要再调套格式工具清掉。默认是 `highlight_color_index` 设为 `wdYellow`。只有本次调用写了具体 `background_color` 时，标记才是这个字符底纹颜色。

## 表与图

- 表格 XML / 网格：本族 `references/table-operations.md`，再 `F_create_table_from_xml` 等。getContent 表：`<tr r>` / `<td r c>` 是逻辑行列（与几何码同一套）。`T_表号_r行_c列` 是单元格几何码。真空格是 `[T_…-start][EMPTY][T_…-end]`（`[EMPTY]` 不是正文）；读文编码时完整格整 seg 仍不唯一则整格这份码，中间可有原文、无 `[EMPTY]`。对几何码 **replace 与 insert 同一套写进这一格**，不是插到格后，也不是接到标记后面；**delete 一条几何码 = 清空该格**。对题目段的 insert 仍是段后本格。填空扫 `[EMPTY]` 再 replace 几何码；不要用题目 insert 填右侧空格。一格一条动作。几何码禁止 `F_get_format_context`（会报错）；写入用默认宋体/12。见到歧义无法操作标记 **不要**对该码 `process_actions`。
- 稿内图表 XML：`references/chart-operations.md` / `references/create-chart.md`；**ChartConfig 属性全表** `references/chart-config-attrs.md`（合集取值与 PPT 相同；禁止猜元素名、禁止把 `data-*` 属性塞进 XML）。
- 数据溯源：`references/data-provenance.md`。
- 示意图：纯技能 `create-diagram`（先 `F_render_svg` 再 `F_insert_image`）；Matplotlib：工作区出图后 `F_insert_image`。
- 对话框上传的图：插入用用户消息里的 `本机路径` + `F_insert_image`。看知识库图片用 `storage_doc_uuid` + `F_capture_document_page_image`。不要 `F_run_terminal` 列目录找图。Word/WPS 页截图暂时不支持，不要对文字稿或知识库 Word 调用。
- 用户说删掉这张图 / 不要这张误插的图：用 `F_delete_image`，传 `image_id`（`I_`）。不要 `F_process_document_actions` delete，不要对 `I_` 调 `F_delete_chart`。
- `\r` / `\f` / `^b` 都是切断符：`\r` 后面从新行起，`\f` 后面从新页起，`^b` 后面从新节起（下一页分节）。读文 display 里看得到。`^b` 不是 `\b`，也不是脚注 `^f`。
- `F_process_document_actions` **支持插入、删除、替换** `\f` 和 `^b`：写在 `insert` / `new` 里即切断；delete 带符的那一段会连切断一起删；replace 的 `new` 去掉符即只留字、取消切断。
- 只换页、不写字：仍可用 `F_insert_page_break` + `target`。正文和换页 / 分节一次写下：用 insert/replace 带 `\f` / `^b`。`^b` 仍只表示下一页分节。加空白页仍走 `F_insert_blank_page`。有哪些节看段落 display 里的 `[节 N]`，不要抄进正文。纸张、边距、分节类型、栏数、页码用 `F_section`，`section` 抄标记里的数字。插入或删除之后序号会变，再改后面的节要重新读文。全篇同一套版心按节多次 `set`。页眉页脚里的文字走 `F_apply_header_footer`。页码域不由 `F_section` 生成。尾注 `endnotePr` 整篇一份，改任意一节就是所有节一起改。用户要不同节各设各的尾注时不要调用，直接说明暂时做不了。纵向对齐 `vAlign` 的 `center`、`both`、`bottom` 在 WPS 不支持，写了也仍是 `top`。WPS 上不要设置这三档，直接说明不支持。不要 `F_manage_ppt_slide`。
- 用户说封面单独成页 / 从这段后面换页 / 插入分页符：用 `F_insert_page_break`，传与 insert 同构的 `target`（段后 `paragraph_codes`，表后 `table`，图后 `chart`/`image`，正文最前 `position: start`）。`target.paragraph_codes` 整串之后切断，不是两码中间。封面单独成页只锚**封面最后一段**，不要把「一、基本信息」等下一页第一段写进 `paragraph_codes`。逗号邻段是消歧，整串都算落点。想让某段去下一页，锚它**前面**那段。
- 插入分页：`insert = "封面日期\r\f"`。插入分节：`insert = "封面日期^b"`。删除：delete 该句 codes（存文含 `\f` 或 `^b` 则切断一起删）。替换去掉换页：`new = "封面日期\r"`。替换去掉分节：`new = "封面日期"`。替换加上换页：`new = "封面日期\r\f"`。替换加上分节：`new = "封面日期^b"`。
- 用户说新增一页 / 新建一页 / 再加一页 / 再加一页空白：仍 `F_insert_blank_page`（默认文末；第 N 页后带 `page_number`；**第 1 页之前**带 `position: "start"`）。不要和分页符工具搞混。不要 `F_manage_ppt_slide`。写内容再用 `F_process_document_actions` / 建表。
- 用户问稿上有哪些批注，或准备删批注：先 `F_list_comments`。不传 `target` 是全文。传了 `target` 只看落在该范围里的，返回的 `index` 仍是全文序号。批注或回复里的图在 `content` 里，当次就能看，图在前后文字中间。不要从读正文或抽图结果里找，也不要对批注图调用 `F_read_file`。
- 增加或删除批注：一次 `F_process_comments`，放进 `comments`。纯文字 `add` 用 `text`。带图改传 `content`（`text` 段和 `image` 段，图只写已有文件的 `path`），不要和 `text` 一起传。定位与改字的 `target` 相同，省略则当前选区或光标。`delete` 只写 `{"type":"delete","index":N}`，N 抄列出的 `index`。不要用句子码去删，不要按批注里的句子去删，不要给已有批注补图，不要在回复里插图。
- 同一次调用里刚加的批注还没有序号。要删它，先再列出。
- 不要把批注意见写进正文，不要回复已有批注，不要把批注标成已解决，不要开修订，不要用 PPT / Excel 工具。

## 意图不清

改什么、写到哪、做成字还是表，你拿不准就先问用户，不要猜着开工具。

## 渠道

channel_id 只用 `F_list_open_channels` 返回的短号，不要编造。没有打开的渠道时先 `F_open_document`。

<!-- injected-tools:start -->
### F_apply_chart_from_xml
按 XML 套用已有图表。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_apply_data_provenance
给还没有引用的内容写入数据溯源。已有引用会失败。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
细则见 references/data-provenance.md。

### F_apply_document_format
按定位套用或纠偏字符格式。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
细则读 skill document-format。

### F_apply_header_footer
按知识库或已打开源写页眉页脚里的文字和字符格式。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_apply_paragraph_format
按定位套用段落版式（P_）。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
细则读 skill document-format。

### F_apply_source_table_format
把知识库源表格格式套到当前稿。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_apply_table_format_from_xml
按 XML 套用已有表的格式。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
细则见 references/table-operations.md。

### F_clear_data_provenance
清除文档全部数据溯源。没有引用也成功。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
细则见 references/data-provenance.md。

### F_create_chart_from_xml
按 ChartConfig XML 在稿中建图。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
细则见 references/chart-operations.md。

### F_create_table_from_xml
按 TableConfig XML 在稿中建表。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
网格与 XML 细则见 references/table-operations.md。

### F_delete_chart
删除稿中指定图表。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_delete_image
删除稿中指定普通图片。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_delete_table
删除稿中指定表格。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_document_style
列出样式定义、新建或修改。不能删除样式定义。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
细则读 skill document-format。

### F_document_style_apply
列出稿上的套用、套用、断开套用。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
套用和 clear 的规则读 skill document-format。目录用 F_toc，本工具不做目录。

### F_extract_chart_xml
抽出稿中图表的 ChartConfig XML。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_extract_document_images
抽取当前文档图片并给出落盘绝对路径。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
改字、套段、普通读文仍用 F_get_document_content。只有需要图片文件路径时才调用。

### F_extract_table_format
抽出表格格式 XML。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_format_transfer
在已打开文档之间迁移格式。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
细则见 word-operations references/document-format-transfer.md。

### F_get_data_provenance
读取内容上的数据溯源。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_get_document_content
读取当前文字渠道的编码正文。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。
改字前先读编码。空文档禁止锚空段，开头用 target.position start。表内第一段和末段旁标 [in_table=T_] 不是入参；第一段写不进表外。表后用 target.table（嵌套表仍在父格内）。正文用 paragraph_codes，可加 text。

### F_get_document_page_info
读取文字渠道的页数等信息。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_get_format_context
读取定位序列上的字符格式，供改字抄写。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
一次 items 抽样多处，禁止全文逐段各调；再把 char_format 抄进写入调用。

### F_get_format_display
读取当前稿格式的展示信息。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_get_table_format_display
读取当前表格格式的展示信息。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_insert_blank_page
在文字稿新增一页空白。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_insert_document_from_file
从工作区文件插入到当前文字渠道。需要另起一段时在 txt 末尾加 \r。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
先读 skill document-format；插入须带 format。需要另起一段时在文件末尾加 \r（工具不自动补）。

### F_insert_image
把图片插入稿中。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_insert_page_break
在文字稿插入分页符，后面的内容从下一页开始。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_list_comments
列出 Word/WPS 文字稿上的批注和全文序号。批注里的图在 content 里，当次能看。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_list_document_operations
列出当前稿可恢复的操作检查点。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_modify_yaml_file
修改工作区或本机 YAML 文件中的指定键。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_optimize_table_display
优化表格显示（列宽等）。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_process_comments
在 Word/WPS 文字稿增加或删除批注。纯文字用 text，带图用 content 的 path。删除用列出时的序号。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_process_document_actions
按编码对 Word/WPS 做替换、删除、插入。insert/replace 须看上下文，需要另起一段时在文本末尾加 \r。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
改字前必须先读 skill document-format；replace/insert 必须带 format。读格式一次 items 抽代表段，禁止全文逐段各调 F_get_format_context。同锚一条 insert（\r 或分片 format）；不同落点才多条。不要先插再逐条套格式。填表一行左题右空时禁止 insert 锚题目，空格用行值工具或 replace 右格。insert/replace 看前后文：新内容应自成一段或后面原文应从新段起时，在 insert/new 末尾加 \r（工具不自动补）；同一段内续写则不要加。

### F_render_svg
把 SVG 渲成会话工作区 PNG，不插入文档。禁止只凭本句调用。本任务里还没读过 skill create-diagram 就先读一次。
Word 再用 F_insert_image；表格再用 F_excel_image insert；PPT 用 picture 的 data-src。

### F_replace_document_from_file
用工作区文件内容替换当前文字渠道定位处。需要另起一段时在 txt 末尾加 \r。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
先读 skill document-format；替换须带 format。需要另起一段时在文件末尾加 \r（工具不自动补）。

### F_restore_document_checkpoint
恢复到指定文档检查点。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_search_document_format
按最终格式搜索。kind=character 和 kind=paragraph 都收 P_。禁止只凭本句调用。本任务里还没读过 skill document-format 就先读一次。
先搜，再改导出的 JSON，再把路径交给对应套用工具。细则读 skill document-format。

### F_section
读、改、插入、删除 Word 节。节号看段落 display 里的 [节 N]。禁止只凭本句调用。本任务里还没读过 skill word-operations 就先读一次。

### F_toc
读、插入、更新、删除或复位一份目录。禁止只凭本句调用。本任务里还没读过 skill document-toc 就先读一次。
display 里的 [目录域 ewC_…] 就是目录编号。
<!-- injected-tools:end -->
