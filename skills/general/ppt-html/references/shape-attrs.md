# 形状 / 段落属性全表（非 chart）

读法：先读本 skill 主文；**改色/字号/对齐/边距/线型/新建形状时必须读本文件，禁止猜属性名**。  
Chart 节点另见 `references/chart-attrs.md`。  
真源：`PptHtmlApplyTypes.TryParseNode`、`PptHtmlParagraphIo` / `PptHtmlStyleIo` / `PptHtmlValignIo`、`PptHtmlNodeSearch.BuildAllowedFields`、`PptShapeTypeMap.IsCreatable`。

省略的属性 = **不改**（不要抄骨架里的只读字段再 apply）。

---

## 0. 标签与身份

| 项 | 说明 |
|----|------|
| 允许标签 | `h1` / `div` / `p` / `table` / `img` / `svg` / `ul` / `li`（大小写不敏感） |
| `ShapeId` | 已有形状必带（改字/改皮）。**禁止对 `group` 改字** |
| 无 `ShapeId` | 视为新建 → 必须 `data-shape-type` + 调用时 `allow_create=true` |
| `style` | 几何：`position:absolute;left:…%;top:…%;width:…%;height:…%`（**相对幻灯片**）。改已有字尽量不写 |
| 禁止 | `data-delete`、`data-chart-source`；删形状走 `F_manage_ppt_shape` |

---

## 1. `data-shape-type`（新建 / 识别）

**可新建（`IsCreatable`）**

| 值 | 说明 |
|----|------|
| `textbox` | 文本框（标签常用 `div`/`p`/`h1`） |
| `table` | 页内表格形状（见 **§ table**）；内嵌网格支持合并/列宽行高/三线/格皮；**不是** chart 内嵌数据表 |
| `picture` | 图片；新建须合法 `data-src`。后缀 `.svg` 时是整张矢量图，不展开内部 |
| `svg` | 内嵌 `<svg>`。页上的框用 `style` 百分比；`viewBox` 留在 svg 里 |
| `chart` | 原生图；须内嵌数据表；属性见 `chart-attrs.md` |
| `media` | 媒体 |
| `line` | 直线 |
| AutoShape 名 | 如 `rectangle` / `rounded_rectangle` / `oval` / `right_arrow` / `flowchart_*` 等（引擎映射表内名） |

**不可新建（只读占位 / 识别）**

| 值 | 说明 |
|----|------|
| `group` | 组壳；禁止对组 apply 改字 |
| `placeholder_*` | 如 `placeholder_title` / `placeholder_body` / `placeholder_other` — 按 ShapeId 改字，不要叠 textbox |
| `smartart` | SmartArt |
| `freeform` | 自由曲线 |
| `unknown` | 未识别 |

异形装饰常被栅格成 `picture`（读出可带 `data-rasterized-from`）。

---

## 2. 填色 / 字体 / 线 / 叠放 / 旋转

| 属性 | 取值 / 说明 |
|------|-------------|
| `data-fill` | `#RRGGBB` 或 `none`（透明/关填色）；`#RGB` 可扩成六位 |
| `data-font-color` | `#RRGGBB`；优先于 `style` 里的 `color` |
| `data-font-size` | pt 数值，可带 `pt` 后缀；范围 **(0, 400]** |
| `data-font-bold` | `true` / `false` |
| `data-font-name` | 字体名字符串 |
| `data-line-color` | `#RRGGBB` 或 `none` |
| `data-line-width` | pt；范围 **[0, 100]** |
| `data-z` | 非负整数叠放顺序 |
| `data-rotation` | 浮点角度（度） |

---

## 3. 段落与列表

| 属性 | 取值 / 说明 |
|------|-------------|
| `data-align` | `left` / `center` / `right` / `justify` |
| `data-valign` | 框内垂直：`top` / `middle` / `bottom` |
| `data-bullet` | `none` / `bullet` / `number`；兼容别名 `true`·`disc`→bullet，`false`→none，`numbered`·`decimal`→number |
| `data-line-spacing` | **倍数** `0–10`（如 `1.5`），或固定行距 `exact:12` / `exact:12pt`（pt∈(0,400]） |
| `data-space-before` | 段前间距，pt（可带 `pt`） |
| `data-space-after` | 段后间距，pt |
| `data-indent-left` | 左缩进，pt |
| `data-indent-first` | 首行缩进，pt |

---

## 4. 文本框内边距

| 属性 | 说明 |
|------|------|
| `data-margin-left` | pt；新建缺省引擎常置 0 |
| `data-margin-right` | 同上 |
| `data-margin-top` | 同上 |
| `data-margin-bottom` | 同上 |

---

## 5. 图片 / 量宽 / 组件

| 属性 | 读写 | 说明 |
|------|------|------|
| `data-src` | 读写 | 工作区相对路径；**禁止** `http`/`https`/`data`/base64。`.svg` 与位图同一路径规则 |

内嵌矢量用 `<svg style="position:absolute;left:…%;top:…%;width:…%;height:…%">…</svg>`，不要再套 `img`。文件引用用 `<img data-shape-type="picture" data-src="工作区相对路径.svg" style="…">`。两种都要能通过安全校验；含 `script`、`foreignObject`、事件属性或外链的会被整次拒绝。更新内嵌是整段换掉 `<svg>`。
| `data-width-from` | **仅 apply** | 值 = 另一叶子 `ShapeId`，本节点宽度跟该字槽 |
| `data-text-width` | **仅 read** | 有字时写出的幻灯片相对宽度 %；apply 写出无效 |
| `data-extends` | apply | `usr-{短名}` 私有组件；须带实例几何；禁止 `pub-`；不能带 ShapeId |
| `data-slot` | apply | 组件槽位名（与库内定义对应） |

---

## 6. 只读 / 骨架字段（不要当改皮稿抄回去指望生效）

| 属性 | 说明 |
|------|------|
| `data-name` | 形状名（读出；apply 不以此改名为主路径） |
| `data-rasterized-from` | 栅格来源提示 |
| `data-depth-capped` | 骨架深度截断标记 |
| `data-editable="false"` | 不可编辑提示 |

---

## 7. 页内 `table` 形状（增强网格）

根节点是 `<table ShapeId="…" data-shape-type="table" …>`（或更新时只带 `ShapeId`）。**写出内嵌网格 = 整表覆写**；引擎**原地**增删行列，禁止指望删表+新建贴皮。

| 属性 / 写法 | 位置 | 说明 |
|-------------|------|------|
| `colspan` / `rowspan` | `td`/`th` | 合并锚点；只写可见格，占用槽不要再写空 `<td>`/`<th>`；未铺满 / 重叠 / 越界 → apply 失败 |
| `data-col-widths` | 表根 | `"25%,25%,50%"`，个数=列数；相对**表框**宽 |
| `data-row-heights` | 表根 | `"30%,70%"`，个数=行数；相对表框高 |
| `data-table-font-name` | 表根 | 整表字体名 |
| `data-table-font-size` | 表根 | pt 数（可带 `pt`） |
| `data-table-font-color` | 表根 | `#RRGGBB` |
| `data-table-style` | 表根 | 本期仅 `three-line`（顶/表头底/底横线） |
| `data-fill` | `td`/`th` | 格底色 `#RRGGBB` 或 `none` |
| 一层 `<span style>` | 格内 | 仅 `color` / `font-weight:bold` / `font-style:italic` |

上限：**40×16**（按逻辑列）。省略内嵌表、只写表级 `data-*` → 不改字。  
**禁止**：嵌套 `<table>`；chart 节点内嵌表写合并/格皮；Word `T_` / TableConfig / getContent 展示表当稿。

示例（新建合并三线）：

```html
<table data-shape-type="table"
       data-table-style="three-line"
       data-col-widths="50%,50%"
       style="position:absolute;left:10%;top:20%;width:60%;height:35%;">
  <tr><th colspan="2">头</th></tr>
  <tr><td>左</td><td data-fill="#F5F5F5"><span style="color:#C00000;font-weight:bold">右</span></td></tr>
</table>
```

---

## 8. `fields` 点名（`F_read_ppt_html` query）

可点名写出的形状字段含：`data-src`、`data-rasterized-from`、`data-fill`、`data-font-*`、`data-z`、`data-line-*`、`data-align`、`data-valign`、`data-text-width`、`data-line-spacing`、`data-space-*`、`data-indent-*`、`data-bullet`、`data-margin-*`、`data-name`、`data-rotation`，以及 chart 全套（见 `chart-attrs`）。  
另：`"table"` = 写出内嵌 `<table>`（不是 `data-table`）。禁止 `fields=all`。  
**`ShapeId` / `data-shape-type` 命中后本就必出**；写进 `fields` 不报错（无操作）。误写 `shape_id` / `shape-id` 也接受。  
搜索档：页内 table 若因格子字命中 `text=`，节点仍是 `table`，带 `data-text-from="table"`（apply 忽略）。

---

## 9. 名称黑名单

| 错误猜测 | 正确 |
|----------|------|
| `data-delete` | `F_manage_ppt_shape` 删除 |
| `data-background` / `background-color` | `data-fill` |
| `data-font-weight` | `data-font-bold` |
| `data-text-align` | `data-align` |
| 任意未出现在本表或 `chart-attrs` 的 `data-*` | **禁止自造** |
