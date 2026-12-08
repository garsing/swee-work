---
name: ppt-html
description: >-
  PPT/WPP 约定 HTML 读写：html_filename、禁止参数塞 HTML、chart 节点与样式属性。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# PPT 约定 HTML

- **改页主路径（按这个顺序，不要一上来 query）：**
  1. 写之前看整页长什么样：`F_capture_document_page_image`（扫目录用 `page_from`+`page_to` 一次最多 9 张）。这一页写完之后不要再截图验收。
  2. **定位要改谁：先走内容骨架** → `F_read_ppt_html({"slide_id":"…","content_only":true})`。从骨架里抄 ShapeId（有字 / textbox / chart / table / 大图）。**禁止**一上来 `query` / `attr`+`pattern`。看结构、对齐装饰用 `compact=true`；完整骨架（只 `slide_id`）只留给看 `data-z` / 装饰框。
  3. 要整节点详细（换数要表、改色/字号）再 `shape_id` 读（不要 `fields=all`）。
  4. 瘦稿 `F_apply_ppt_html(path=…)`。**禁止**在工具参数里直接塞 html 字符串。
- **`query` 是后备，不是第一跳。** 骨架已经对上 ShapeId 就不要再搜。只在这些情况才 `query`：内容骨架对不上某个字/图；只要 picture 面积排名；只要一次带出 chart 内嵌 `table`。不要同一页拆成类型搜 + 文字搜 + 再搜。
- **禁止**用默认 `F_read_ppt_html(slide_id)` 完整骨架摸布局。装饰页又贵又不全。已截过图不要再整页完整 read。三档：**`content_only=true`** 定位内容（主路径，可配 `min_area` 默认 1）；**`compact=true`** 去掉栅格装饰、看结构；**完整**（默认）对齐装饰框 / 看 `data-z`。
- **禁止**为摸页、列 ShapeId、找字/图、写瘦稿而 `full=true` 或「全量导出 + Python」。日常改页只走上面四步。
- **本页按属性搜叶子（后备；不要当第一跳）**：`F_read_ppt_html` 传 `query`（或短写 `attr`+`pattern`），可选 `match`、可选 `fields`。回约定 HTML，不是 JSON 表，不是整页 `<section>`。
  - 可搜字段四个：`text`、`data-shape-type`、`shape_id`、**`data-rasterized-from`**（栅格来源；无则空串。装饰线常 `freeform`；找真位图必须写 `match=and` + `pattern:^$`）。
  - `attr=text` + `pattern=".+" ` = 所有带字叶子；指定字用正则，`|` 为或。页内 `table` 的格子字参与 `text`，命中节点仍是 `table`（`data-text-from=table`），不要当成 textbox。chart 内嵌表单元格不参与 `text`。搜索档：有正文的异形装饰（未知名自选图形等）不过滤成 picture，仍按原类型 + `text` 命中。
  - `attr=data-shape-type`：`pattern` 写骨架上的类型名。找图用 `chart`、找照片用 `picture`、找字槽用 `textbox`，也可 `chart|picture`。常见值还有 `table` / `line` / `media` / `rounded_rectangle` 等。`group` 不算命中。
  - **picture 向**（`data-shape-type` 的 pattern 能匹配到 `picture`，含混搜）：命中写 `data-area`（页面积占比，数字）与 `data-area-rank`，**按面积降序、扁平无组壳**；超 80/20 **不失败**，按面积取前 N，开头写 **【截断】**（共多少、只回多少）。不要换正则补全。混搜时用 `data-shape-type` 区分 chart/picture。
  - 不能用 query **搜** `data-fill` / `data-src` / `data-chart-type`（这些是写出字段，用 `fields` 点名）。
  - **`fields`（可选）**：点名要写出的约定属性（1～24）。可与 `query` 或**叶子** `shape_id` 同传。`query` 不传 = 默认骨架重要字段（ShapeId / 类型 / `style` / z / 旋转 / 正文≤40）。叶子 `shape_id` 不传 = 该节点全部详细字段；传了 = 只点名写出（`ShapeId` / 类型 / `style` 仍必出）。**组 / 整页骨架不要传 `fields`。** `ShapeId` / `data-shape-type` 写进 `fields` 不报错。常见误写 `shape_id` / `shape-id` 也接受并归一。
  - **`table` 不是属性**：现网没有 `data-table`。详细读是节点里的子标签 `<table>`；`fields` 里写 `"table"` 才把内嵌表写出来。`data-shape-type=table` 是表格**形状**（query 筛），和 `fields:["table"]` 不是一回事。
  - 禁止 `fields` 写 `all` / `detail`；要整节点详细 → 叶子只传 `shape_id`。含 `table` 或 `data-src` 时搜索命中顶 20。
  - 装饰线常栅格成 `picture`；优先用 `data-rasterized-from` 筛，再看面积排名，不要换正则硬凑。
  - 多条 `query` **必须写 `match`**：`and`=同一叶子同时满足，`or`=两类叶子并集。不要写 `all`/`any`。同一条 `pattern` 里的 `|` 才是或（如 `chart|picture`）。`and` 零命中时不要当成或再搜一遍类型。
  - 只匹配叶子。非 picture 向：组壳若出现，只表示父节点（同一父组下的命中合并进一个壳），**禁止对组 apply**。picture 向扁平无组壳。
  - 几何在 `style`（带 `%`，**相对幻灯片**）；有 `fields` 时即使没点几何也默认带 `style`。
  - **不要**为列出 ShapeId、找 chart/picture 而完整骨架或 `full=true` + Python。先 `content_only`；chart 换数优先骨架抄 id 再 `shape_id` 详细读表。`query` + `fields:["data-chart-type","table"]` 只留给骨架对不上时。
  - 与 `full` / `shape_id` 互斥。
  - **不要**把搜索 HTML 当整页 apply 稿。改字只写叶子 ShapeId + 完整正文。
- 装饰极多仍先截图 + `content_only` → 瘦稿。无字大图在骨架里对不上再 picture 面积排名 → **`F_capture_ppt_shape` 一次看多张确认**。**禁止**再拆一层 group、禁止重建文字层、禁止说「改不了」。字是页上活文本，不是母版、也不是嵌在背景图里。
- **一字一槽、槽数对不上：** 先 `F_manage_ppt_shape` 删多出来的单字叶子，再 apply 剩下的叶子（封面「电变智枢」4 槽 →「标注」2 槽：删「枢」「智」，改「电」「变」为「标」「注」）。标签槽少就改现有叶子，多出来的字合并或省略；槽多就删多余叶子。**不要**因 2 字对 4 字、3 标签对 4 标签停下来问用户，也不要重建文字层。**禁止对 group 改字。**
- 瘦稿示例（**必须是带字的叶子**，不要带 style）：

  ```html
  <section style="position:relative;width:100%;height:100%">
    <div ShapeId="sid256-s12">新标题</div>
    <div ShapeId="sid256-s19">新副标题</div>
  </section>
  ```

- 原生图表走约定 HTML 的 chart 节点（内嵌 table 灌数）。不要用 Word `C_` / ChartConfig，不要绑页内 table；新建无表会失败。
- **改 chart 皮（高频易错，先看这里）：**
  - 关图例：`data-legend="none"`（**不是** `false`）。
  - 关网格：`data-gridlines="false"`（图级）。
  - 轴刻度字色：`data-axis-x-tick-color` / `data-axis-y-tick-color`（**不要**猜 `data-axis-font-color`）。
  - 饼扇区要百分比：`data-show-percentage="true"`；只要百分比再 `data-show-value="false"`；表内仍写原始数。**不要**写已废除的 `data-data-label-type`。
  - 常用与**全部**图级/轴/系列属性：必须 `调用 skill 工具，name 为 ppt-html，再按其资源根读取 references/chart-attrs.md`，**禁止猜属性名**。
- **改已有 chart（换数）**：瘦稿**只写 ShapeId + 内嵌 `<table>`**。不要抄详细读的 `data-*`。**结构**听新表/稿（系列类型、挂轴 `data-axis=y|y2`、有无次轴、标签开闭）；**外观**从旧图白名单贴皮（主题盘、轴字/轴线、系列色、gap、区填色、plot-box 等），稿显式再盖。未写 `data-chart-type` 时 AddChart2 跟旧图类型。整图类型只铺底；列上 `data-series-type` 盖该列。饼图不要写系列 `data-color`。饼百分比标签写法见上「改 chart 皮」。**不要写 `style`**。不要 `allow_create` 另造一张漂在标题上。要第二块图请 `duplicate_group`，不要提层抄几何。
- **页内 table 形状（`data-shape-type=table`，不是 chart 内嵌表）：**
  1. `F_get_presentation_content` → 抄 `slide_id`
  2. `F_read_ppt_html`（`content_only` 抄 ShapeId；要网格再 `shape_id` 详细读，`fields` 可带 `"table"`）
  3. **改已有表**：瘦稿 = `ShapeId` + 需要的表级 `data-*` + **完整**内嵌网格（写出内嵌表 = **整表覆写**；引擎原地扩缩行列，**不**删表重建）
  4. **只改框/三线/字体**：可只写表级 `data-*`，不写内嵌表则不改字
  5. `F_apply_ppt_html` 之后停止。不要验收截图，不要目视判断这张表好不好看。
  - 支持：`colspan`/`rowspan`（只写可见格，占用槽不要再写空 `<td>`/`<th>`）、`data-col-widths` / `data-row-heights`、`data-table-font-name|size|color`、`data-table-style=three-line`、格 `data-fill`、一层 span 字色/加粗/斜体
  - 上限 **40 行 × 16 列**（按逻辑列）
  - **禁止**：Word `TableConfig` / `T_` / `S_`、把 Word getContent 展示表 HTML 当 apply 稿、chart 内嵌表写合并/格皮、表内再嵌 `<table>`、指望「只改一格」差分
  - 属性全表见 `references/shape-attrs.md` § table
- **改形状皮 / 段落 / 新建类型（非 chart）**：高频名见下；**全部**属性必须 `调用 skill 工具，name 为 ppt-html，再按其资源根读取 references/shape-attrs.md`，**禁止猜属性名**。
- 改色：`data-fill` / `data-font-color`（省略则不改原色）。
- 字号/粗体/字体/叠放：`data-font-size` / `data-font-bold` / `data-font-name` / `data-z`。
- 线：`data-line-color` / `data-line-width`。
- 段落：`data-align` / `data-line-spacing` / `data-space-before|after` / `data-indent-left|first` / `data-bullet`。
- 文本框内边距：`data-margin-left|right|top|bottom`（新建缺省置 0）。
- 异形装饰栅格为 picture（`data-rasterized-from`）。
- 没有把握的图不要编 `data-src` 新建 picture。占位：留下 duplicate 页上已有的 picture，不改 `data-src`。按 `ppt-design` 命中的场景决定找不找图；要找才读 `ppt-image`。不要上网搜图。
- 顶层 `<section>` 下既可以是 shape，也可以是 group。group 也有 ShapeId。
- 定位第一跳用 `content_only=true`（可配 `min_area`）。`compact=true` 看结构。默认只 `slide_id` 仍回完整 3 层骨架（到层 group 空壳、`data-depth-capped`），**不要当第一跳**。触顶或深度未写完时，开头是 **【截断】** / **【深度截断】**，不要把下面当整页。与 `query` / `full` / 叶子 `shape_id` 互斥。
- 叶子 `shape_id` → 该节点详细字段（填色/字号/边距等）。组 `shape_id` → 从该组孩子起再出一窗骨架（仍展开 3 层）。组内节点仍挂父组，`style` 与顶层同一套页 `%`。
- 骨架只有 ShapeId / type / 几何 / `data-z` / 旋转 / 正文最多 40 字。不要把骨架当完整样式稿。
- 禁止把默认骨架（含只带 `path`、不带 `full` 导出的文件）整页当 `F_apply_ppt_html` 稿。改已有字只写 ShapeId + 完整正文。要改色/字号：先对叶子再读详细再 apply；列出 ShapeId 先 `content_only`。
- 几何一律相对幻灯片。`<section style="position:relative;width:100%;height:100%">`。形状/group 用 `position:absolute`，`left/top/width/height %` 都相对页面，不相对父组。
- 只支持 `position:relative`（section）和 `position:absolute`（形状）。写 `fixed` / `sticky` / `static` → 整次失败。可省略（省略则按上一句默认）。`position` 不表示「相对谁」。
- 改已有字：尽量只写 ShapeId + 正文，不要无故改 style。要再来一块组 → `F_manage_ppt_shape` `duplicate_group`（散形状先 `group`）。不要手写子几何当复制。
- 新建 group：手写 group 底下无 ShapeId 的可建节点，且 `allow_create=true`。空 group 失败。不要把 `data-extends` 当复用一组的主路径。
- 删组或删子都走 `F_manage_ppt_shape`（删组 id=整组带走）。组成组 / 拷组也走这个工具。
- 约定 HTML 是内容编辑面，勿用空白页 HTML 重建验收视觉克隆。
- 默认不能新建；空白页第一次搭骨架才 `allow_create=true`。
- 垂直对齐：`data-valign`（`top` / `middle` / `bottom`；省略不改）。
- 量宽：read 有字才印 `data-text-width`（相对幻灯片百分比，一位小数）。apply 写 `data-width-from="{ShapeId}"` 让本节点宽度跟该字走；`data-text-width` 写出无效。
- **禁止** `data-delete`。删形状走 `F_manage_ppt_shape`。
- 已有 `placeholder_*` 按 ShapeId 改字，不要叠 textbox。
- 新块用瘦稿：`data-extends="usr-{短名}"` + 实例几何 + `data-slot`。禁止 `pub-`。
- 私有没有的 id → apply 失败。先 `pull` 或 `extract`。
- 落地后改文案按 ShapeId 走 `F_apply_ppt_html`（只写要改的节点）。不要对未删的同一块再 extends。要换整块：先 `F_manage_ppt_shape` 删齐上次那组 id，再 extends。
- 禁止把 `F_read_ppt_html` 的默认骨架再当下一页写入稿。
