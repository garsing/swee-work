---
name: ppt-operations
description: >-
  PPT / WPP 读页、约定 HTML、管页、背景、动画与过渡。对上此类任务先读本文件。已打开的稿只用本族工具，不要解压文件或用终端、Python 读写。 改的是本机已经打开的 Word、WPS、Excel、PowerPoint 窗口，用 F_*。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# PPT / WPP

已打开的演示文稿只走本族工具读和写。终端、读文件、写文件留给工作区里的 HTML、图片和脚本。不要解压 pptx，不要读 `ppt/slides` 里的 xml，不要用 Python 库读写这份稿。

先 `F_get_presentation_content` 看页、`slide_id` 和每页文字，了解整份在讲什么。不要为了扫目录对每一页调用 `F_read_ppt_html`。整稿原图用一次 `F_extract_presentation_images`，不要为抽图逐页读 HTML。改页、对形状才按 `slide_id` 读那一页。约定 HTML 编辑前必须读 skill `ppt-html`。

**找 ShapeId：先骨架，不要一上来 query。**
- 截图定布局后，`F_read_ppt_html` **`content_only=true`** 拿本页有字 / chart / table / 大图的 ShapeId。看结构用 `compact=true`。
- 要详细（换数要表、改皮）再 `shape_id`。
- **`query` 后备**：骨架对不上、或只要 picture 面积排名 / 只要 chart 内嵌表时才用。不要同一页拆成多次搜。无字大图对不上再面积排名 + **`F_capture_ppt_shape({"shape_ids":[…]})` 一次看多张确认**。**禁止**只凭面积排名/整页坐标猜 id。

摸整页布局仍用截图（一次最多 9 张/单张），不要用完整骨架代替截图。写回 `F_apply_ppt_html(path=…)`，**禁止**在工具参数里直接塞 HTML 字符串。**不要**主动走 `full=true` / 全量+Python。细则在 `ppt-html`。
整份换风格的步骤在读过 `ppt-design` 主文之后的 `references/restyle-deck.md`，不要在工具主文展开。
跨稿的 `source_channel_id` / `channel_id` 只用 `F_list_open_channels` 返回的短号，不要编造。列表里已有的稿**不要**再 `F_open_document` 确认号；同一路径会复用原号，不是每次换新号。

写之前摸布局：`F_capture_document_page_image` 用 `page_from` + `page_to`（连续、一次最多 9 页）一次回多张独立图，每张前面写 `index` 和 `slide_id`。超过 9 页再调下一段（10–18）。一页写完或整份写完之后，禁止再截图做视觉校验，不要逐页重看。无字找图确认形状只发生在还没贴进这一页之前：面积排名后用 **`F_capture_ppt_shape` 的 `shape_ids`**（仅已打开 ppt/wpp；须同页；一次最多 9 张；知识库不支持）。不要一张张连截来扫目录。**不要**用完整骨架代替写之前的布局截图；定位用 `content_only`。`page_from`/`page_to` 只给已打开的 PPT/WPP 渠道；Word / 表 / 网页 / 知识库不要传。

增删/复制/挪页：`F_manage_ppt_slide`（主键 slide_id / slide_ids）。页内动画：`F_ppt_animation`（ShapeId）。换页过渡：`F_ppt_transition`。这一页自己的底：`F_ppt_background`（`slide_id`）。铺满的图片形状仍走形状工具，看整页用页截图。需要副本先管页 duplicate，不要用空白页 HTML 重建整份视觉克隆。
`duplicate` 可带 `source_channel_id` + `slide_ids` 从另一份已打开的同宿主演示文稿按序拷页（两边都写出，不要编造 channel_id，只用 `F_list_open_channels` 返回的短号）；省略 `to_index` 接到目标尾部，整段挨着。跨稿格式跟源。不要用终端拷文件当主路径。`delete` 可用 `slide_ids` 一批删（须 confirm；不可重复；不能删光）。`move` 仍一页一个 `to_index`。动作不认的 `source_channel_id` / `slide_ids` 不要带。

加页或改好看 → 再读 skill `ppt-design`。内容图只有用户给的文件或文件夹，或用户点名的参考稿抽图。不要上网搜图。做法见 skill `ppt-image`。
删页内形状、把散形状组成组、拷一组到本页/另页/同宿主另一份稿 → `F_manage_ppt_shape`（`delete` / `clear_shapes` / `group` / `duplicate_group`）。删掉这一页自己的全部形状用 `clear_shapes`，只传 `slide_id`，不必先读 HTML 抄 id；页还在。只删其中几个仍用 `delete`。不要指望 apply 省略节点会删。删页走 `F_manage_ppt_slide` 的 `delete` 并 `confirm=true`。整页复制仍 `F_manage_ppt_slide` `duplicate`。
已有组复制走拷组，不要先 extract 再 extends。从零新块才 `allow_create` / 库（库不主推；组件库细则见本族 `references/ppt-lib.md`）。插页/改好看仍读纯技能 `ppt-design`。约定 HTML 仍读纯技能 `ppt-html`。
`add` 后空标题/正文占位符已被引擎清掉；有占位符的旧页 / `duplicate` 页按 ShapeId 改字。

<!-- injected-tools:start -->
### F_apply_ppt_html
用工作区 HTML 文件写回一页；默认不能新建，须 allow_create=true；禁止参数里塞 HTML 字符串。改已有 chart 只交 ShapeId+表，引擎写入包内嵌表并回读。禁止只凭本句调用。本任务里还没读过 skill ppt-html 就先读一次。
约定 HTML 细则必须先读 skill ppt-html。

### F_capture_document_page_image
截取已打开表格、PPT、浏览器或知识库 PDF/表格/PPT 的页图或区域图。Word/WPS 页截图暂时不支持。PPT 摸布局一次最多 9 张独立图，编号在文字里；精看用单张。网页不带 ref 仍是当前可视区；带 ref 裁这一块并给其中的节点编号，要再往上传 up（从 1 起）。形状裁切请用 F_capture_ppt_shape。多个形状一次最多 9 张独立图。不要 F_read_ppt_html 整页骨架。禁止只凭本句调用。本任务里还没读过当前任务对应的技能就先读一次。

### F_capture_ppt_shape
截取已打开 PPT/WPP 形状：shape_id 单张，或 shape_ids 一次最多 9 张独立图确认候选。无字找图：面积排名后必须先看过这些图再答。整页仍用 F_capture_document_page_image。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。
ppt-html

### F_extract_presentation_images
一次导出当前演示文稿里够大的原图，并在每页文字中标出位置和绝对路径。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。
了解整份用 F_get_presentation_content。不要为抽图逐页 F_read_ppt_html。小图、图表、整页截图不是原图。

### F_get_presentation_content
读取演示文稿有哪些页、slide_id。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。

### F_manage_ppt_lib
搜、看、拉、抽、删 PPT 组件库；落地用瘦稿 data-extends。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。
组件库细则见 references/ppt-lib.md。

### F_manage_ppt_shape
按 slide_id 用 delete 删除指定形状，用 clear_shapes 删掉这一页上的全部形状且页还在；group 组成组，duplicate_group 只平移拷组。删页走 F_manage_ppt_slide 的 delete 并 confirm=true。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。

### F_manage_ppt_slide
按 slide_id 增删、复制或移动幻灯片；add 会清空空标题/正文占位符。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。

### F_ppt_animation
按 ShapeId 列出或改页内动画。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。

### F_ppt_background
按 slide_id 读或改这一页自己的幻灯片背景（纯色或图片）。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。
铺满的图片形状不是背景。get 才导出原图。只传 path 是拉伸贴边。拉伸留白/溢出以及当前宿主写不了的平铺会失败，请用户在「设置背景格式」里手动调，不要假装已经设好。纯色再写回是固定色。kind=other 不能按原样写回。

### F_ppt_transition
按 slide_id 列出或改换页过渡。禁止只凭本句调用。本任务里还没读过 skill ppt-operations 就先读一次。

### F_read_ppt_html
按页读约定 HTML。定位先 content_only 骨架，不要一上来 query。compact 看结构；完整骨架只留给对齐装饰/看 z。query 是后备（骨架对不上 / 面积排名 / 只要表）。摸布局用截图；不要主动 full=true。禁止只凭本句调用。本任务里还没读过 skill ppt-html 就先读一次。
约定 HTML 细则必须先读 skill ppt-html。
<!-- injected-tools:end -->
