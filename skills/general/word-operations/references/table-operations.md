<!-- migrated from general/table_operations/SKILL.md; read via parent skill + path=references/table-operations.md -->

# 表格操作（table-operations）

**对象编号**：`T_` 表（`F_get_document_content` 中 `<table id="T_xxx">`）；表内已有段 `P_`（改字时用）。Word Chart 为 `C_`，见 **`references/chart-operations.md`**；普通图片为 `I_`（`<image id="I_xxx">`），插入见 **`这一步做不到`** / **`create-diagram`**。

> **PPT/WPP 页内表不走本 Skill。** 演示文稿里的原生 table 形状用约定 HTML（`ppt-html`：`F_read_ppt_html` / `F_apply_ppt_html`），不是 `T_` / 本文件的 `<table>` 稿。Word 与 PPT 的表稿不要混用。

## 与图表对称 — 「改数据」为何路径不同（必读）

表格与图表在 **格式 / 数据 / 删+重建** 上分流思路一致，但 **已有对象改数据** 的工具 deliberately 不同：

| 维度 | 表格（本 Skill） | 图表（`references/chart-operations.md`） |
|------|------------------|----------------------------|
| 对象编号 | `T_`；表内段 `P_` | `C_` |
| 改格式 | `F_apply_table_format_from_xml`（没写 `<tr>` 时不改字） | `F_extract_chart_xml` / `F_apply_chart_from_xml` `scope=format` |
| **改数据（结构不变）** | 空格码 / 格内 `P_` 改字，不用 XML 增量改 Data | **XML + CSV**，`extract/apply` `scope=data` |
| 格内某句 / 删插 | `F_process_document_actions` + `paragraph_codes` | **无**（图无 `P_` 句级改字） |
| 格子纯文本（真空格） | getContent 空格码 `T_…_r_c` + process_actions 填格 | 与正文改字相同：显式 `char_format` |
| 改结构 | `F_delete_table` → 完整 XML → `F_create_table_from_xml` | `F_delete_chart` → 完整 XML → `F_create_chart_from_xml` |

### 为什么已有表格改数据不用 XML，而用扁平化工具？

表格在 Word 里的 **结构远比图表复杂**：

- 行列数、**合并单元格（Merge）**、列宽、嵌套子表、格内多段 `P_` 等，都体现在 Table XML 的 `<Table>` / `<Data>` 里
- 真实文档里常见「标签格 + 右侧空格」「跨行跨列」「格内长文本」，**不是**简单的矩形数据矩阵

若让大模型 **直接编辑或套用带 Merge 的 Table XML 来改已有表数据**：

- 极易改错 `Merge`、行列与 `<Data>` 槽位对不齐，导致 **排版错乱或写错格**
- XML 体积大、嵌套深，模型 **难以稳定理解**「第几个 `<td>`/`<th>` 对应屏幕上哪一格」
- 增量 patch 一处数据往往牵动合并拓扑，**不适合**作为日常改数路径

因此 **已有表改数据** 刻意不走「extract Data XML → 手改 XML → apply Data」：

| 场景 | 扁平化工具 | 说明 |
|------|------------|------|
| 改 **格子纯文本**（空或非空） | **§3.5** `read_row_values` → `apply_row_values` | 按 **行 + 整行可写槽 values**；不想改传 `<keep/>` |
| 改 **格内某句**（只动一句、删/插） | **§三** `F_process_document_actions` + `paragraph_codes` | 按编码定点 replace，不碰 Merge XML |
| **新建表** 或 **§四 整表重建** | 完整 Table XML（`F_write_file` 直接写省略 `<Data>`） | 一次性 **从零写** 结构与数据，合并用 rowspan/colspan，不要手写 Merge、不要补空占位 Cell |

**已下线（勿调用）**：`F_extract_table_data` / `F_apply_table_data_from_xml` — 正是为避免回到「用 XML 改已有表数据」这条难懂、易错的路径；日常改数请用 **§3.5** 与 **§三**。

### 为什么图表改数据可以直接用 XML？

图表数据本质是 **规整的序列矩阵**：若干系列 × 每系列若干数据点 + 类别标签，**没有**合并格、嵌套表、句级编码。

- `ChartConfig` 的 `DataTable` 多为 **CSV（DataFile）或扁平 Rows**，大模型与 Python 都容易生成、校验
- `F_extract_chart_xml` `scope=data` 与 `F_apply_chart_from_xml` `scope=data` 在 **系列数/点数不变** 时可可靠整表换数
- 结构真要变（增删系列、改点数）→ 图表也走 **删图 + 完整 XML 重建**（与表 §四 同范式）

**混排文档**：先插图/表后，光标常在刚插入对象之后，紧接创建下一对象时可 **不传 `target`**；插图流程读 `references/chart-operations.md`。

---

## 单元格内联 HTML（`<span style>`，必读）

建表后格内文字带浅黄**字符底纹**（不是单元格底纹），方便看出是新表。

建表/填 Data 时，单元格可写纯文本，或用 **一层** `<span style='…'>文本</span>` 做局部字色/加粗/斜体。  
真源：`HtmlParser.ParseHtml`。**只认下列 CSS**，其它写了会被静默忽略（不要猜 `font-size` / `underline` / `background`）：

| style 属性 | 效果 | 示例 |
|------------|------|------|
| `color` | 字色 | `color:red` 或 `color:#FF0000` |
| `font-weight` | 加粗 | `font-weight:bold` |
| `font-style` | 斜体 | `font-style:italic` |

```html
<span style='color:#C00000;font-weight:bold'>重点</span>
```

- 须用引号包住整个 `style` 值；标签须闭合。
- 非整表字体：整表字体写在 `<table font-name font-size font-color>` 上，或 §2.3 定点 `char_format`。
- **禁止**把 `F_get_document_content` 的 `<table><tr><td>` 展示 HTML 当写入方言。

---

## 展示优化边界 — `F_optimize_table_display`（必读）

本工具是 **新建表后的初次粗调**（缩列宽、降字号，让格内 **尽量少换行**），**不是**通用「表格美化」或「改格式后必做」步骤。

| ✅ 可调用 | ❌ **禁止**调用 |
|-----------|----------------|
| **`F_create_table_from_xml` 成功返回 `table_id` 后，同表本会话第一次** | 文档里 **早已存在** 的表（用户没点名优化） |
| **§四 删表重建** 成功后，对 **新** `table_id` 第一次 | 刚 **`F_apply_table_format_from_xml`** / **`F_apply_source_table_format`** / 粗迁之后 |
| 用户 **明确要求**「优化展示 / 少换行 / 塞进页宽」 | 刚 **改数据**（§3.5 填空、§三 改句、行值写入）之后 |
| 新建表 **明显** 多行折行、溢出页宽 | 稿里列宽已设好且 **展示正常** |
| | 仅为习惯、「对齐模板」、或 **无具体问题** 时 |

**原则**：已有排版 **往往比算法结果更好**；**勿不假思索** 对每张表、每次改格式/改数后都 optimize。**用户明确不要** 时跳过。

---

## 零、已有表格 — 先判任务

改已有表时 **必须先分流**，路径工具不同、**禁止混用**：

```
用户要改已有表
    │
    ├─ 只改格式（字体/三线表/列宽等，单元格文字不变）
    │     ├─ 整表字体 / 边框 / 列宽 ──► §2.1 本地 `<table>` 稿或 §2.2 KB 粗迁+精迁
    │     └─ 只改表内 **某些段落** 的字符格式（文字不变）──► §2.3 F_apply_document_format + target_paragraph_codes
    │
    ├─ 改格子纯文本（结构不变，空格或非空格）
    │     └─ §3.5 read_row_values → apply_row_values
    │           ⚠️ 布局只看 read 扁平 slots；不想改传 `<keep/>`
    │           **禁止**看 getContent 的 `<table><td>`
    │
    ├─ 只改格内某句 / 删 / 插（需要 P_ 消歧）
    │     └─ §三 F_process_document_actions + codes / paragraph_codes
    │
    └─ 大规模改数据 或 改行列/合并结构 或 格内含嵌套子表/长文本
          └─ §四 删旧表 → 写完整 XML → F_create_table_from_xml 重建
```

| 任务 | 典型信号 | 走哪节 |
|------|----------|--------|
| 三线表、整表字体、边框样式 | 「格式像模板」「改成三线表」 | §2.1 或 §2.2 |
| 只改表内 **某几句** 的字体/加粗/字色（**不改字**） | 「审议结论那格加粗」「表内这句改仿宋」 | **§2.3** |
| 改 **格子纯文本**（标签、已填、空槽） | 「把类型改成产教融合型」「把空格填上」 | **§3.5**（按 slots 传 values，不想改传 `<keep/>`） |
| 只改格内 **某句** / 删插 | 「只改这一句、前后句当消歧」 | **§三** |
| 整表换数据、增删行列、改合并；格内嵌套子表 | 「表从 3 列变 5 列」「整张表重做」「格里有子表」 | §四 |

**按单元格状态分流（关键）**：

| 单元格状态 | 示例 | 工具 |
|------------|------|------|
| **空**（无文字，无 `P_`，display 有空格码） | 微专业名称右侧空格 | **§3.5** replace/insert 该空格码（填这一格） |
| **非空格子纯文本**（表头/标签/已填） | `微专业名称`、已填姓名 | **§三** replace 其 `P_` |
| **只改格内某段**（需要 `P_` 消歧） | 格内多段只改一段 | **§三** `process_actions` replace |
| 只改格式不改字 | 表头加粗 | **§2.3** |

**全局禁止**：

- 用题目/标签 `P_` 的 **insert** 去填同一行右侧空格（字会接到标题后面）→ **§3.5** 对空格码填格
- 把空格码和邻段 `P_` 拼进同一 `codes` → 失败；一格一条
- 对空格码 `F_get_format_context` → 会报错；写入用默认宋体/12
- 把空格码当成 `target.table` 光杆表号（会当成整表之后）
- 只想改格式时，在 `<table>` 稿里写属性、**不要写 `<tr>`**。写了 `<tr>` 会按稿覆盖格子文字
- 用 `F_apply_table_format_from_xml` / `F_apply_source_table_format` **只改某一格某段的字符格式**（二者按整表稿，不能按 `P_` 定点；定点用 **§2.3**）
- 用 `F_process_document_actions` 的 replace/delete **改表格格式**（不支持 `T_` 编码替换整表）
- 用 `F_apply_table_format_from_xml` **粘贴 KB 的 `T_xxx.xml`** 做模板迁移（须 `F_apply_source_table_format`）

**已下线（勿调用）**：`F_extract_table_data` / `F_apply_table_data_from_xml`（`table.extractData` / `table.applyDataFromXml`）— 填空改走 **§3.5** 行值工具；**原因见上文「改数据为何不用 XML」**。

---

## 一、表格新建和插入

请按照以下步骤操作：

**第一步看文章**  
调用 `F_get_document_content` 看一下文章。

**第二步确定插入位置**  
用户未说明插入位置时，默认在**当前光标处**（`F_create_table_from_xml` **不传** `target`），无需再向用户确认。
用户指定某句/某表/某图/某图片之后时，传与 insert 同构的 **`target`**（`codes` / `table` / `chart` / `image`）。正文最前用 **`target: {"position":"start"}`**。不要传已废弃的顶层 `position`，**不要**调用 `F_find_position`，**不要**先 insert 换行再建表。

**第三步确定展示形式**

1. 用 `F_write_file` 写根为 `<table>` 的稿。**不要写 `TableConfig` / `General` / `Properties` / `Data`。** 旧稿会被拒绝。

#### `<table>` 稿（写 XML 必读）

根就是 `<table>`。格式属性写在所属标签上，格子文字写在 `<td>` 里。

| 节点 | 说明 |
|------|------|
| `<table>` | 整表：字体、`width`、`align`、边框、底纹。取值见下面「属性取值」。三线表写边框，不要写 `Style=ThreeLine` |
| `<tblGrid><gridCol width="磅"/>` | 列宽，单位磅 |
| `<tr>` | 行高、是否表头行 |
| `<td>` | 格子文字。合并只写可见格的 `colspan` / `rowspan` |

最小可抄：

```xml
<table font-name="宋体" font-size="12">
  <tblGrid>
    <gridCol width="120"/>
    <gridCol width="180"/>
  </tblGrid>
  <tr>
    <td>指标</td>
    <td>数值</td>
  </tr>
  <tr>
    <td>WACC</td>
    <td>8.46%</td>
  </tr>
</table>
```

CSV 不要挂进稿里。用 `这一步做不到` 把矩形 CSV 转成上面这份稿再 `F_write_file`。

#### 属性（写 XML 必读）

下面每一条都是建表和套表现在会写入的属性。键写在对应标签上。没写的键不动。磅数是纯数字，小数点用 `.`，不要写 `pt`、`cm`。颜色是 `#` 加 6 位十六进制，如 `#000000`；位数不对就变成自动色。不要写 CSS。

**边框键**。整表：`border-top`、`border-bottom`、`border-left`、`border-right`、`border-inside-h`（内部横线）、`border-inside-v`（内部竖线）。格子只写四边：`border-top`、`border-bottom`、`border-left`、`border-right`。意义是这条边画不画、画成什么样。用法：三线表顶线和底线要线，左右和两条内部线写 `nil`，表头下划线写在该行每个 `<td border-bottom="...">` 上。新建表会先打开全部网格线，没写的边就留着。

值是用空格分开的「线型 磅」，颜色可以再加一截。

| 写法 | 结果 |
|------|------|
| `1.5` | 单线 1.5 磅。只写磅数时线型就是单线 |
| `single 1.5` | 单线 1.5 磅 |
| `single 0.75` | 单线 0.75 磅 |
| `dashed 0.5` | 虚线 |
| `dotted 0.5` | 点线 |
| `double 0.5` | 双线 |
| `nil` 或 `none` | 这条边不画 |
| `single 1.5 #000000` | 单线 1.5 磅，黑色。`auto` 表示不另设颜色 |

线型只认 `single`、`dashed`、`dotted`、`double`。别的词能解析也会画成单线。磅数会落到最近的一档：`0.25`、`0.5`、`0.75`、`1`、`1.5`、`2.25`、`3`、`4.5`、`6`。对不上就用最近档，并在警告里说明。

这些都会失败，报「边框无法解析」：`single`（没有磅数）、`1.5pt`、`1.5pt solid`、`solid 1.5`。整表边上解析失败时，表仍可能建成，这条边不画，回包带警告。格子边上解析失败时，这次建表失败。

新建表会先打开全部边框。没写的边保持网格线。三线表必须把左右和内部边写成 `nil`，顶线和底线写 `single 1.5`（或只写 `1.5`），表头下划线写在该行每个 `<td border-bottom="single 0.75">`。

```xml
<table font-name="宋体" font-size="10.5" align="center"
  border-top="single 1.5" border-bottom="single 1.5"
  border-left="nil" border-right="nil"
  border-inside-h="nil" border-inside-v="nil">
  <tr>
    <td border-bottom="single 0.75">主要指标</td>
    <td border-bottom="single 0.75">数值</td>
  </tr>
</table>
```

**`<table>` 上会写入的键**

| 键 | 意义 | 用法 | 值 |
|----|------|------|----|
| `font-name` | 整表字体 | 全表同一种字体时写在这里，不要写到格子上 | 字体名，如 `宋体` |
| `font-size` | 整表字号 | 全表同一个字号 | 磅数，如 `10.5` |
| `font-color` | 整表字色 | 全表同一个字色 | `#RRGGBB` |
| `width` | 整表宽度 | 要跟版心一样宽写 `100%`；要固定总宽写磅数。列宽另见 `gridCol` | 磅数如 `415`；百分数如 `100%`；或 `auto` |
| `align` | 整表在版心上的左右位置 | 表要居中就写这个。不是格子里文字的居中 | `left`、`center`、`right`。其它词按左对齐 |
| `indent` | 整表左缩进 | 表要离版心左缘再进一截时写 | 磅数 |
| `layout` | 列宽是否按内容再撑开 | 列宽已经写死、不想被文字撑开时写 `fixed` | `fixed` 关闭自动调整。其它词（含 `autofit`）打开。不写则不动 |
| `wrap` | 正文是否环绕表格 | 表要浮在文字旁边时写 `around` | `around` 环绕。其它词不环绕 |
| `overlap` | 环绕表能否叠在别的环绕表上 | 只有环绕表才需要 | `overlap` 允许重叠，并在尚未环绕时打开环绕。其它词不允许 |
| `margin-top` `margin-right` `margin-bottom` `margin-left` | 默认单元格内边距 | 全表格子留白要统一时写。某一格单独留白写在该 `<td>` 上 | 磅数 |
| `cell-spacing` | 单元格之间的空隙 | 格子之间要分开时写 | 磅数 |
| `fill` | 整表底色 | 整张表同一个底色 | `#RRGGBB` |
| `caption` | 表的替代文本标题 | 给读屏用，不是页面上的「表 1」 | 一段文字 |
| `description` | 表的说明 | 给读屏用 | 一段文字 |
| `style` | 套用文档里已有的表格样式 | 只有样式名已经存在时才写。三线表不要走这里 | 样式名。不要写 `ThreeLine` |
| 六条边框键 | 整表各边和内部线 | 见上面「边框键」 | 见上面边框值 |

**`<gridCol width>`**

意义是这一列多宽。用法：要固定列宽时，每一列写一个 `<gridCol width="磅"/>`，个数等于逻辑列数。值是纯数字、单位磅，如 `width="120"`。不读版心，也不按页面缩放。几列相加超过版心时表会出界；`align="center"` 时左右一起出界。又写了 `width="100%"` 又写了更宽的列宽时，列宽仍按这些磅数设置。

**`<tr>` 上会写入的键**

| 键 | 意义 | 用法 | 值 |
|----|------|------|----|
| `height` | 这一行的高度 | 要规定行高时，和 `height-rule` 一起写 | 磅数 |
| `height-rule` | 行高怎么用 | `exact` 是正好这么高；`atLeast` 是至少这么高，字多了可以更高 | `exact`、`atLeast`。其它词（含 `auto`）按内容 |
| `header` | 这一行是跨页重复的标题行 | 表会跨页、表头要在下一页再出现时，写在表头那一行 | `1` 是标题行。其它词不是 |
| `cant-split` | 这一行能不能被分页拆开 | 一行不要断到两页时写 | `1` 禁止拆开。其它词允许 |

**`<td>` / `<th>` 上会写入的键**

| 键 | 意义 | 用法 | 值 |
|----|------|------|----|
| `colspan` | 这一格横跨几列 | 横着合并时只写这一格，被盖住的位置不要再写空 `<td>` | 正整数。缺省或不是正整数时按 1 |
| `rowspan` | 这一格纵跨几行 | 竖着合并时只写起始格，下面被盖住的位置不要再写 | 正整数。缺省或不是正整数时按 1 |
| `width` | 这一格的宽度 | 某一格要单独定宽时写 | 磅数、百分数如 `50%`，或 `auto` |
| `valign` | 格内文字的垂直位置 | 字要在格子上下居中或贴底时写。左右居中不是这个键 | `center`、`bottom`。其它词（含 `top`）贴顶 |
| `fill` | 这一格的底色 | 只有这一格要底色时写在格子上，不要写整表 | `#RRGGBB` |
| 四边 `border-*` | 这一格自己的四条边 | 表头下划线写在表头行每个格子的 `border-bottom` | 与整表边框同一套值 |

格子里的字左右居中，建表后用 `F_apply_paragraph_format` 的 `alignment`。表稿里没有这个键。

整表字体写在 `<table>` 上。某一格里只有一部分字要加粗、斜体或另设字色时，把那些字包在 `<span style="...">` 里。`style` 用分号隔开，只认这三项：

| 项 | 取值 |
|----|------|
| `font-weight` | `bold`，或 `700` / `800` / `900` |
| `font-style` | `italic` 或 `oblique` |
| `color` | `#RRGGBB`，或 `rgb(红,绿,蓝)`，或颜色名 `red` `black` `white` `gray` `blue` `green` `yellow` `orange` `purple` `pink` `cyan` `magenta` `brown` `navy` `maroon` `olive` `lime` `aqua` `silver` `gold` |

例：`<td><span style="font-weight:bold">处理</span></td>`。

格内已有内表时，套用稿在该格里写 `<table id="T_内表"/>`。`id` 的意义是哪一张内表，值是抽出得到的表号。新建时才在 `<td>` 里写带 `<tr>` 的完整内层 `<table>`，内层用上面同一套键。

套回和建表还会写这些键：`x-anchor`、`y-anchor`、`x-spec`、`y-spec`、`x`、`y`、`from-left`、`from-right`、`from-top`、`from-bottom`、`fill-style`、`fill-color`，行上的 `align`，格上的 `text-direction`（`lrTb`、`tbRl`、`btLr`、`lrTbV`、`tbRlV`）、`margin-*`、`fit-text`、`border-inside-h`、`border-inside-v`、`border-tl2br`、`border-tr2bl`。

Word 上还可以写 `look`、`bidi`、格上的 `no-wrap`。WPS 文字写不了这三键，不要写。`look` 是表格样式旗标，`bidi` 是从右向左排，`no-wrap` 是格内不换行。`fit-text` 在 WPS 上仍可写。

`look` 以这次写上的旗标为准，没写上的关掉。清空写 `look=""`。有 `x`、`y` 或其它定位键就是环绕，不必再写 `wrap="around"`。

边框磅数不是 0.25、0.5、0.75、1、1.5、2.25、3、4.5、6 时，取最接近的一档，warnings 里有说明。`dashed` 是间隙较大的虚线，`dashSmallGap` 是间隙较小的虚线。线型或 `fill-style` 不在能写的值里时，整次失败，表不动。某个属性写到一半失败时，其余继续，调用仍成功，返回里分开列出成功的键和失败的键。

#### 网格规则（手写 XML 必读）

**已有表**改数仍走 §3.5 / §三。**新建 / §四 重建**才写完整 `<table>` 稿。合并只写可见格的 `rowspan`/`colspan`，被占住的位置不要再写空 `<td/>`。

**先定列，再写行（布局必做，否则上面几行全要返工）：**

1. **一张表只有一套逻辑列。** 每一行铺开后必须占满同一列数。标签个数可以不同，占住的列必须一样。
2. **先找竖线最多的那一行，用它定列数，再写其它行。** 不要先按「上面看起来几列」写完，再在下面拆格加列——一加列，上面所有行的 `colspan` 都要改。
3. **空着要填的格也是可见格**，必须写 `<td></td>`。只有被 `rowspan`/`colspan` 吃掉的位置才省略。
4. **上下两段列法差很多**（上面像 4 格、下面像 6 格，且不是简单并格）：不要硬并成一张。拆成 **两张表**，或左边标签格里 **再套一张小表**。套表时外层继续用自己的列，内层自己定列，互不改 `colspan`。
5. 建表失败且提示未铺满逻辑列：是列数没定好，按最细那一行重算，**不要**补被合并吃掉的空格。

| 规则 | 说明 |
|------|------|
| 只写可见格 | 每行可见 `td`/`th` 个数 = 该行可见格数，**不是**逻辑列数，也不是第 1 行可见格数 |
| `colspan="N"` | 占用 N 列；其后 **不要** 再写 N−1 个空 `<td/>` |
| `rowspan="N"` | 占用下方 N−1 行同列；那些位置 **不要** 再写空 `<td/>` |
| 列数 | 由铺格算出。列宽写在 `<tblGrid>`，个数按逻辑列 |
| 可见真空格 | 本格就是空内容时可以写 `<td></td>`；合并占位不能写 |

整表 6 列时，上面「看起来 4 格」用 colspan 并回去（抽检行先写，定下 6 列）：

```xml
<tr>
  <td>评估负责人姓名</td>
  <td></td>
  <td colspan="2">联系电话</td>
  <td colspan="2"></td>
</tr>
<tr>
  <td rowspan="3">生成内容评估</td>
  <td>人工抽检</td>
  <td>抽样数量</td>
  <td></td>
  <td>合格率</td>
  <td></td>
</tr>
<tr>
  <td>关键词抽检</td>
  <td>抽样数量</td>
  <td></td>
  <td>合格率</td>
  <td></td>
</tr>
<tr>
  <td>分类模型抽检</td>
  <td>数量</td>
  <td></td>
  <td>合格率</td>
  <td></td>
</tr>
```

7 列简例（地区×季度表头）：

```xml
<table>
  <tr>
    <td rowspan="3">地区</td>
    <td rowspan="3">产品</td>
    <td colspan="2">第一季度</td>
    <td colspan="2">第二季度</td>
    <td rowspan="3">全年合计</td>
  </tr>
  <tr>
    <td>销售额</td>
    <td>同比增长(%)</td>
    <td>销售额</td>
    <td>同比增长(%)</td>
  </tr>
  <!-- 数据行：跳过已被 rowspan 占用的列，只写可见格 -->
</table>
```

`F_create_table_from_xml` 失败时，按返回错误中的 **行号** 修正 XML，勿用 `F_modify_yaml_file` 改 `.xml`。

**第四步取数和做数据分析**  
**必须用 Python 拉数并生成 CSV**（禁止用 `这一步做不到` 把大量 JSON 读进对话）：

1. **接口取数**：先 `这一步做不到` 看「数据量与方式选择」，再用 `F_write_file` + `这一步做不到` 拉数，CSV 输出到脚本同目录  
2. **知识库文件取数**：`这一步做不到` 拿 `matched_documents[].storage_doc_uuid` → `import kb_file_api` → `read_excel(storage_doc_uuid)` / `read_csv(storage_doc_uuid)` → 分析 → 输出 CSV 到脚本同目录（**禁止** `open("xxx.xlsx")` 读 KB 源文件）

**第五步数据的展示**

1. 用 Python 把 CSV 转成根为 `<table>` 的稿，再用 `F_write_file` 写入
2. `F_read_file` 检查格式文件（有效数字、百分数等）
3. `F_create_table_from_xml` 展示；**记下返回的 `table_id`**

**第六步展示优化（仅新建表后第一次）**

1. **仅当** 上一步为 **`F_create_table_from_xml` 成功、且本表尚未 optimize 过**：用返回的 `table_id` 调用 **`F_optimize_table_display` 一次**
2. 稿里列宽已经合适且预览/建表结果 **无明显折行** → **可跳过**
3. 用户 **明确** 不要自动排版 → **跳过**
4. **勿** 对已有表、改格式/改数据后的表习惯性调用（见上文「展示优化边界」）

---

## 二、已有表格 — 改格式

**原则**：套回时，稿里写了的属性按稿覆盖，没写的不动。稿里**没有 `<tr>`** 时不改格子文字。有 `<tr>` 时文字以稿为准，且行列、合并必须和现表一致，否则整次失败、表不动。有 `<tr>` 且格内已有内表时，该格必须写 `<table id="T_内表"/>` 桩且编号与现表一致，否则整次失败、表不动；桩只表示保留内表。该格底纹/边框以及桩前、桩后的字可按稿改（`前<table id="T_in"/>后`），不能靠外表稿改内表里面的字。套现表若在 `<td>` 里写了带 `<tr>` 的完整内层表，也整次失败、表不动（完整内层表只用于 `F_create_table_from_xml`）。没写 `<tr>` 时内表不必写桩、仍保留。删内表用 `F_delete_table`。目标表用工具参数 `table_id`，稿根不要写外表编号。

### 2.1 自建 XML

适用：用户指定整表字体、边框、列宽等。只改格式时不要写 `<tr>`。

1. **定位**：`F_get_document_content` → 记下 `table_id`（`T_` 开头）
2. **（可选）现状**：`F_extract_table_format` 抽出当前 `<table>` 稿。格内嵌套表不展开，写成 `<table id="T_内表"/>`；要内表格式对该编号再抽一次
3. **写 XML**：`F_write_file` — 根为 `<table>`。只改字体就写 `font-name` / `font-size` / `font-color`。三线表写 `border-top="single 1.5"`、`border-bottom="single 1.5"`，左右和 `border-inside-h` / `border-inside-v` 写 `nil`，表头下划线写在该行 `<td border-bottom="single 0.75">`。取值见「属性取值」。**不要写 `TableConfig` 或 `Style=ThreeLine`**
4. **套用**：`F_apply_table_format_from_xml`（`table_id` + `path` 或 `xml_content`）
5. **勿默认** `F_optimize_table_display`（改格式 **不是** 新建表）

### 2.2 继承 KB 模板格式 — **仅用户明确要求时**

适用：用户 **明确要求** 表格「像知识库模板」——列宽、三线表、合并、表字体等。**格式迁移 / 段落精迁**（`document-format-transfer`）**默认不走本节**；勿因「表看起来不像模板」自行精迁。

**不要**在本节手填 KB 的 `T_xxx.xml` 到 `F_apply_table_format_from_xml`。

1. **粗迁（整篇表字体）**：`F_format_transfer` — 对齐 KB 后对所有表 apply **standard 三字体**；不改列宽/边框/文字  
2. **单表仍不像** → 读 **`document-format-transfer` Skill §九**，执行：
   - `F_get_table_format_display` → 选定 `kb_table_id`（catalog **原样复制**）
   - `F_apply_source_table_format`（`target_table_id` + `kb_table_id`）
   - 套用 KB 单表稿的列宽、边框、合并（行列一致时）和整表字体。稿里的格子文字会按稿覆盖
3. **勿默认** `F_optimize_table_display`（KB/XML 已带列宽时，再 optimize **易破坏**；仅用户点名「少换行」时考虑）

---

### 2.3 表内段落字符格式（不改文字）

适用：行列与文字 **不变**，只改表内 **某些 `P_` 段落** 的字符格式（字体、字号、加粗、字色等）。

**推荐工具**：**`F_apply_document_format`**（`charFormatOnly`，不改文字、不 `set_Style`）。

`target_paragraph_codes` = **一条定位序列** → 整段 Span 一次性套用同一格式。只认 `char_format`。

**不要用**：

- `F_apply_table_format_from_xml` / `F_apply_source_table_format` — 整表稿，不能按单段定点
- `F_process_document_actions` — 改 **文字**，不是改格式

**表内改段**：`target_paragraph_codes` 只写 **`P_`**（码已唯一，不要传 `in_table`）。重复 `P_` 用 **`suggested_locator_codes`** 消歧（见 `document-format` §3.1、§3.3），**禁止** `index` / `indexes`。

#### 2.3.1 前置

1. `F_get_document_content` 刷新 `T_` 与表内 `P_`
2. 确认目标段在目标表内；表内同码 ≥2 次须用 `suggested_locator_codes` 整串加长 `target_paragraph_codes`

#### 2.3.2 explicit — 指定字符格式

```json
{
  "target_paragraph_codes": "P_00006,P_00007,P_00008",
  "mode": "explicit",
  "char_format": {
    "font_name": "仿宋",
    "font_size": 12,
    "is_bold": true
  }
}
```

（上例 `P_00007` 为套格式目标段，前后邻段来自 `ambiguous_codes` 的 `suggested_locator_codes`。）

#### 2.3.3 消歧与失败

- 表内同码 ≥2 次：读 `ambiguous_codes[].occurrences[].suggested_locator_codes`，写入 `target_paragraph_codes`
- 未消歧 → 整次失败 + `ambiguous_codes`；读 `occurrences[].context` 后重调
- 要 **先看再改**：`F_get_format_context`（目标序列）→ 抄 `char_format` → `F_apply_document_format`

更完整规则见 **`document-format` Skill**。

---

## 三、已有表格 — 改已有内容（非填空）

适用：行列结构不变，改 **已有单元格文字**（表头标签、已填数据、有 **`P_`** 的句子）。**勿用于补空槽**（空槽无 `P_` → §3.5）。

**为何用 `P_` + replace 而非 Data XML**：见开篇 **「改数据为何不用 XML」** — 按段编码定点改字，不碰 Merge 拓扑。

**工具**：`F_process_document_actions`（replace / delete / insert）

码已唯一，**不要**再传 `in_table`。重复 `P_` 用 **`suggested_locator_codes`** 写入 `paragraph_codes`（见 `document-format` §3.3），**禁止** `index`。

### 3.1 前置

1. `F_get_document_content` 获取 `T_` 与表内 `P_` 编码
2. 确认要改的段落在目标表内；表内同码 ≥2 次须加长 `paragraph_codes` 为 `suggested_locator_codes`

### 3.2 replace 表内段落

```json
{
  "action": [{
    "type": "replace",
    "detail": {
      "original": {
        "paragraph_codes": "P_00006,P_00007,P_00008"
      },
      "new": "会议同意按修订方案推进。"
    }
  }]
}
```

- `paragraph_codes`：**仅 P_**，逗号分隔且须连续；**整串**须在 display 中唯一匹配（不要求每个码都唯一；重复码 + 邻段可同串）
- 不要把真空几何码和 `P_` 写进同一字段；表后插入用 `target.table`；不要传 `in_table` 入参
- **禁止**拆步：不要先改全文唯一码、再单独删/改重复码；重复句与邻句一次 replace 完成（见 `document-format` §3.3）
- 表内改字：replace/insert 须带 `detail.format`（见 `document-format` Skill）；缺格式该条失败

### 3.3 delete / insert 表内锚点

- **delete**：与 replace 一样用 `original.paragraph_codes`（P_）或一条几何码 `original.codes`（`T_…_r_c` 清空该格）。也认 `deletion` / `target`
- **insert**：`target` 六选一 — 句后 `{"paragraph_codes": "P_…"}`；段后 `{"paragraph_codes": "P_…"}`；表后 `{"table": "T_…"}`；Chart 后 `{"chart": "C_…"}`；图片后 `{"image": "I_…"}`；正文最前 `{"position":"start"}`；定位成功后**固定插在其后**；省略 `target` = 光标插入

### 3.4 不适用本节的场景

- 要改 **整列/整表** 大量单元格 → **§3.5** 或 §四  
- **空单元格无 `P_`**，无法 replace → **§3.5**  
- 要改 **列数、行数、合并** → §四（`process_actions` 不能改表结构）

---

## 3.5、已有表格 — 空格码填空

getContent 里行是 `<tr r>`、格是 `<td r c>`（与几何码同一套 1-based）。`T_表号_r行_c列` 是单元格几何码：真空格为 `[T_…-start][EMPTY][T_…-end]`（`[EMPTY]` 不是正文、不要写入 new）；**读文编码时完整格整 seg 在故事串上仍不唯一**时整格也改成这份码，中间可以留下原文、无 `[EMPTY]`。对码 replace / insert **都是写这一格**。见到歧义无法操作标记 不要对该码 process_actions。

| 锚点 | insert | replace | delete |
|------|--------|---------|--------|
| 空格码 `T_…_r_c` | **填这一格**（与 replace 等价） | **填这一格** | **清空该格** |
| 段落 `P_` | **该句之后**（现网语义，不改） | 覆盖该句 | 删该句 |
| 光杆表号 `target.table` | **整表之后**。顶层表：表外正文。**嵌套表：该表下方、仍在父单元格内**（不拆出父表） | 不适用 | 不适用 |

填空扫 `[EMPTY]`，优先 **replace 该空格码**；insert 空格码只是等价填格，**不是**插到格后、行后、表后，也不是接到空码标记后面。不要用题目 `P_` 的 insert 填右侧空格。一格一条，禁止把空格码和 `P_` 拼串。空格码 **禁止** `F_get_format_context`（会报错）；`format.char_format` 写默认宋体/12。

```json
{"type":"replace","detail":{"original":{"codes":"T_0Lt2x7NL_r8_c2"},"new":"1. …\r","format":{"char_format":{"font_name":"宋体","font_size":12,"is_bold":false}}}}
```

非空格改字仍 replace 其 `P_`。改行列/Merge → **§四**。

---

## 四、已有表格 — 大规模改数据或改结构

适用：整表换数据、增删行列、调整合并、列宽与数据强绑定、**格内含嵌套子表**等 **结构级** 变更。

**原则**：套回不能改行列数。要增删行列或改合并 → **删旧表，写完整 `<table>` 稿，新建表**。

### 4.1 步骤

1. **摸底**：`F_get_document_content` 记下旧 `table_id`（删前由 mutating 流程 **自动 checkpoint**，无需另备 XML）  
2. **（可选）保留格式参考**：`F_extract_table_format` 抽出 `<table>` 稿；KB display 见 §2.2  
3. **删除旧表**：**`F_delete_table(table_id)`** — 阅读返回的 `message`（表已删、**光标停留在被删表格原开头处**）。删嵌套表只去掉该内表，外层表应还在；若回包失败且提到外层表被一并删除，不要继续当删成功。
4. **写完整 XML**：`F_write_file` — 根为 `<table>`，列宽在 `<tblGrid>`，可见格 + rowspan/colspan  
5. **重建**：`F_create_table_from_xml(filename)` — **不传 `target`**（删表后光标已在原表开头；建表后光标在新表后换行处）  
6. **（可选）** 对新 `table_id` **仅第一次** 调用 `F_optimize_table_display`（见「展示优化边界」；列宽已满意或用户不要则 **跳过**）  
7. **（可选）**：`F_get_document_content` 确认新 `T_` — **删表后不必紧接调用**；重建完成或需展示编码时再 get

### 4.2 与 §2.1 / §2.2 的分工

| 变更类型 | 做法 |
|----------|------|
| 只改字体/三线表，数据不动 | §2.1 或 §2.2 |
| 只改表内某几句 **字符格式**，文字不动 | **§2.3** |
| 只改格内 **某句** | §三 |
| 改格子纯文本（真空格） | **§3.5**（空格码填格） |
| 改行列数、合并、嵌套子表、整表换结构 | **§四** |

---

## 五、工具对照

| 目的 | 工具 |
|------|------|
| 新建表 | `F_write_file` → `F_create_table_from_xml` |
| 按 `<table>` 稿套回 | `F_apply_table_format_from_xml` |
| KB 粗迁（全表 standard 字体） | `F_format_transfer`（见 `document-format-transfer`） |
| KB 单表精迁（列宽/Style/Merge/字体） | `F_get_table_format_display` → `F_apply_source_table_format` |
| **表内段落字符格式**（定点 `P_`，不改字） | **`F_apply_document_format`** + `target_paragraph_codes`（重复时用 `suggested_locator_codes`；见 §2.3） |
| 格内某句 / 删插 | `F_process_document_actions` + `codes` / `paragraph_codes` |
| **格子纯文本（填空）** | getContent 空格码 + **`F_process_document_actions`**（§3.5） |
| 删除已有表 | **`F_delete_table`**（光标落在原表开头，读 `message`） |
| 大规模改结构 / 嵌套子表 / 长文本 | **`F_delete_table`** → 完整 XML → `F_create_table_from_xml`（不传 target） |
| 列宽/字号展示优化 | `F_optimize_table_display`（**仅新建表后第一次**或用户明确要求；见「展示优化边界」） |
| 抽出 `<table>` 稿 | `F_extract_table_format` |

**已移除 / 勿调用**：

- `F_update_table_from_xml` / `table.updateFromXml`（已移除，勿调用）
- **`F_extract_table_data` / `F_apply_table_data_from_xml`** 以及行值读写 F_* — 填空改走 **§3.5 空格码**  

改已有表格式请用 `F_apply_table_format_from_xml` 或 `F_apply_source_table_format`（KB 精迁）。只改格式时稿里不要写 `<tr>`。

---

## 六、常见错误

| 错误做法 | 正确做法 |
|----------|----------|
| 看 getContent 的 `<table><td colspan>` 规划写入 | **只读 read 的 `slots` 个数**；getContent 只取 `T_` |
| 按 `empty_count` 只传空槽 / 按 HTML 视觉列数凑 values | **整行可写槽**：不想改传 `<keep/>` |
| replace **标签段** 填旁边空格 | **§3.5** 空槽写新值，标签位 `<keep/>` |
| 对题目段 **insert** 填同行空格 | **§3.5**；insert 不会跳到右侧空格 |
| `"paragraph_codes": "P_00007"` 做 replace | `"paragraph_codes": "P_00007"`；表后 insert 用 `target.table` |
| 只改几个格子的字，却整表套回带 `<tr>` 的稿 | **§3.5** 行值或 §三（只改某句）。套回会按稿覆盖所有写出的格子 |
| 先改唯一码再删重复码（拆多步） | 一次 replace：`codes` 用 `suggested_locator_codes` 整串（重复码+邻句），见 `document-format` §3.3 |
| 用 replace 补 **空单元格** | **§3.5**（空格子无 `P_`） |
| 使用 `anchor` / 只传空槽 | **整行槽**，长度 = `slots.length`；不想改传 `<keep/>` |
| 用 `F_apply_table_format_from_xml` 只改表内 **一段** 加粗/字体 | **§2.3** `F_apply_document_format` + `target_paragraph_codes` |
| 表内改格式却传 `in_table` | 不要传 `in_table`；重复时加长 `target_paragraph_codes` 为 `suggested_locator_codes` |
| 用 `F_apply_table_format_from_xml` 贴 KB `T_xxx.xml` | `F_apply_source_table_format` |
| 对已有复杂表手改 Data XML 改数 | **§3.5** 行值或 §三 `P_`；完整 XML 仅新建/§四 |
| 用图表式 extract/apply 改表数据 | 表无 `scope=data`；用行值 / `process_actions` |
| 大规模改结构仍用 `process_actions` 逐格 replace | §四 删表 + 完整 XML 重建 |
| 调用已下线的 `F_extract_table_data` / `F_apply_table_data_from_xml` | **§3.5** 行值工具或 §四 |
| 写出 `TableConfig` / `General` / `Style=ThreeLine` | 根必须是 `<table>`。三线表写边框。旧稿重新抽出 |
