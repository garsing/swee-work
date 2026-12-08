---
name: excel-operations
description: >-
  Excel / WPS 表格的读区域、写区域、格式、结构、透视与活图。对上此类任务先读本文件。已打开的表只用本族工具，不要解压文件或用终端、Python 读写。 改的是本机已经打开的 Word、WPS、Excel、PowerPoint 窗口，用 F_*。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# Excel / WPS 表格

已打开的表格只走本族工具读和写。终端、读文件、写文件留给工作区里的脚本和 CSV。不要解压 xlsx、xls，不要读 `xl/workbook.xml`、`xl/sharedStrings.xml`，不要用 Python 库读写这份表。

定位用 **工作表名 + A1**（如 `Sheet1!A1:D20`），读结果必须带地址，禁止靠数行列去推。

先 `F_get_workbook_content` 看有哪些表、多大。读一块用 `F_read_excel_range`，写回 `F_write_excel_range`。管表 `F_manage_excel_sheet`。静态格式 `F_apply_excel_format` / `F_get_excel_format`。条件格式 `F_apply_excel_conditional_format`。合并/插删行列 `F_apply_excel_structure`（改完重读 addr）。

**区域上限：** 不带 `path` 的读仍 100×40 / 4000，超则截断并回 `<table>`。带 `path` 导出不回 table，最多 5 万行 × 50 列 / 250 万格，超限失败，把 `range` 拆成多次再导。写、套格式、条件格式、透视源、图源同一档；写请一次传入整份 CSV，禁止按约 90 行切块。图 dest 仍 80×40。读格式仍 1000 格。结构插删 `count` 最多 50。删大量行：导出 → `这一步做不到` → 新 sheet 写入，不要结构工具海量 `count`。

**写格子 ≠ 画版式。** `F_write_excel_range` 只灌**规整矩形 CSV**，不能写合并、不能写 HTML/colspan。参照纸质表或截图建表时，**第一步就必须按终局网格铺格**（几列、哪格标签、哪格留空、哪几格稍后才并）。`F_apply_excel_structure` 只能把已有格子拼起来，不能加列、不能把一格里的字拆开。禁止先倒字再「用合并修版式」。细则：`调用 skill 工具，name 为 excel-operations，再按其资源根读取 references/excel-write-structure.md`。

**格式字段全表（禁止猜键名）**：`调用 skill 工具，name 为 excel-operations，再按其资源根读取 references/excel-format.md`。

透视或底稿活图：再读本族 `references/excel-pivot-chart.md`，再 `F_excel_pivot` / `F_excel_chart`。改源后 refresh；禁止用 write 改透视结果区。活图 ChartConfig 绑单元格，禁止 Rows；**Chart/Column 属性全表**见 `word-operations` → `references/chart-config-attrs.md`。

贴 png / 截图 / 封面：`F_excel_image`（list / insert / update / delete / export）。要已有图片的文件用 `export`，`list` 不写文件。定位用**工作表名 + 单个 A1**。对话框上传图用用户消息里的 `本机路径`。示意图先 `F_render_svg` 再 insert。不要用活图代替贴图，不要用 Word 的 `F_insert_image`。

**排序和筛选：** `F_excel_sort_filter`。先 `list` 看当前工作表上的面板，再 `add` / `update` / `clear`。`update` 和 `clear` 用 `list` 给出的序号。

排序只移动 `range` 里的列。某一列要跟着排序，必须把该列写进表头这一行的 `range`。`range` 没盖住的列留在原处，不会跟着换行。筛选箭头也只出现在 `range` 上。例如编号在 A、姓名在 B、地区和金额在 C:D。只要地区和金额一起排，`range` 用 `C1:D1`，编号和姓名留在原行。编号和姓名也要跟着动，`range` 必须写成 `A1:D1`。

筛选列的勾选用 `in`。同一列的比较写成一条 `expr`，两段之间只用小写 `and` 或 `or`，例如 `>=100 and <=500`、`<=0 or >=1000`。不要用 `eq`、`gte`。同一列不能同时有 `in` 和 `expr`。不同列不要写成 `or`。先排后筛。写入成功时回包 `sorts` 就是这次排的列。之后 `list` 若仍是空数组，表示这块表头对不上已保存的排序键，不要为了填 `sorts` 反复 `update`。

`F_read_excel_range` 的表格和 `path` 导出都只含筛选后仍可见的行。被藏起的行不会出现。两个勾选读回仍是 `in`，不要改写成 `="甲" or ="乙"`。

<!-- injected-tools:start -->
### F_apply_excel_conditional_format
列出、添加、替换或清除条件格式。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_apply_excel_format
给区域套静态数字/边框/填充等格式。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_apply_excel_structure
合并单元格或插入删除行列；改完须重读地址。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_capture_document_page_image
截取已打开表格、PPT、浏览器或知识库 PDF/表格/PPT 的页图或区域图。Word/WPS 页截图暂时不支持。PPT 摸布局一次最多 9 张独立图，编号在文字里；精看用单张。网页不带 ref 仍是当前可视区；带 ref 裁这一块并给其中的节点编号，要再往上传 up（从 1 起）。形状裁切请用 F_capture_ppt_shape。多个形状一次最多 9 张独立图。不要 F_read_ppt_html 整页骨架。禁止只凭本句调用。本任务里还没读过当前任务对应的技能就先读一次。

### F_excel_chart
列出、创建、抽出、套用或删除底稿内嵌活图。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。
透视与活图细则见 references/excel-pivot-chart.md。

### F_excel_image
列出、插入、更新、删除或导出底稿中的普通图片。要文件路径用 export，list 不写文件。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。
贴 png / 截图 / 封面用本工具；随数据变的图仍用 F_excel_chart。示意图先 F_render_svg。

### F_excel_pivot
列出、创建、刷新或删除数据透视表。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。
透视与活图细则见 references/excel-pivot-chart.md。

### F_excel_sort_filter
排序和筛选。list 看面板，add/update 写表头行、排序列和筛选列，clear 按序号关掉一块。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。
排序只移动 range 里的列。筛选勾选用 in，比较用 expr（and/or 只在同一列、最多两段）。读表格和 path 导出只含筛选后仍可见的行。

### F_get_excel_format
读取区域上的静态格式。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_get_workbook_content
读取表格渠道有哪些表、多大、表头预览。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_manage_excel_sheet
新增、重命名或删除工作表。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_read_excel_range
按工作表名+A1 读取一块单元格（值或公式）。大表算数用 path 导出，不要扫回包 table。筛选隐藏的行不出现在表格和导出里。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。

### F_write_excel_range
按工作表名+A1 写入一块单元格，或清空。一次灌整份 CSV，不要按约 90 行切。禁止只凭本句调用。本任务里还没读过 skill excel-operations 就先读一次。
<!-- injected-tools:end -->
