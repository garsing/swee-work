# Chart 属性全表（附录）

读法：先读本 skill 主文「改 chart 皮」；**改皮 / 查名必须读本文件，禁止猜属性名**。  
真源：`PptHtmlChartIo.ParseFormat` / 列解析 / `ParseAxisExtras`。省略的属性 = 不改（换数时外观多从旧图白名单贴）。

**已废除（禁止写）：** `data-data-label-type`。

---

## 0. 换数瘦稿纪律

- 已有 chart：瘦稿**只写 ShapeId + `<table>`**；要改皮再**显式**写本表属性。
- **不要写 `style`**（几何跟旧图框）。
- 表内写**原始数**；百分比靠 `data-show-percentage`，不要把单元格改成 `20%`。
- 饼图扇区一般**不要**写系列 `data-color`。**新建**饼图未写则按类别分色；改已有图仍跟旧图扇区色。
- 布尔类：`true` / `false`（字符串）。颜色：`#RRGGBB` 或 `none`（透明/关填色）。

---

## 1. 图级属性（chart 根节点）

| 属性 | 取值 / 说明 |
|------|-------------|
| `data-chart-type` | `column`（=`column_clustered`）/ `bar` / `line` / `pie2d`（=`pie`）/ `pie3d`。未写则换数跟旧图。整图类型只铺底；列上已写 `data-series-type` 的系列不被盖掉。**混合图（柱+折等）换数时建议显式写底型 `column`**，勿指望引擎从旧图 `xlCombination` 直接建图 |
| `data-title` | 图标题文案 |
| `data-title-font-size` | 标题字号 |
| `data-title-font-bold` | `true` / `false` |
| `data-title-font-color` | `#RRGGBB` |
| `data-theme` | 主题盘名；当前 apply 侧多落到默认 Office 样式（写 `office` 即可；勿自造盘名当必生效） |
| `data-chart-style` | 图表样式编号（Office ChartStyle 整数） |
| `data-legend` | 图例位置：`top` / `left` / `right` / `bottom`；**关用 `none`（不是 `false`）** |
| `data-legend-font-color` | 图例字色 `#RRGGBB` |
| `data-show-data-labels` | 图级：是否显示数据标签 `true`/`false`（会落到未单独写的系列） |
| `data-show-value` | 图级：标签是否显示**数值**（对齐 COM `ShowValue`） |
| `data-show-percentage` | 图级：标签是否显示**百分比**（对齐 COM `ShowPercentage`；饼图常用） |
| `data-gridlines` | 主值轴主网格：`true` / `false` |
| `data-gap-width` | 柱/条间距（数值） |
| `data-overlap` | 系列重叠（数值） |
| `data-plot-color` | 绘图区填色 `#RRGGBB` 或 `none` |
| `data-chart-area-color` | 图表区填色 `#RRGGBB` 或 `none` |
| `data-plot-box` | 绘图区外框：`left,top,width,height`（相对坐标，逗号分隔小数） |
| `data-plot-inside` | 绘图区内边距盒：与 `data-plot-box` **同格式** `left,top,width,height`（对应 COM PlotArea Inside*） |
| `data-data-markers` | 图级数据标记开关（折线类）`true`/`false` |
| `data-marker-size` | 图级标记大小 |
| `data-chart-line-weight` | 图级线粗 |
| `data-axis-y-min` | 主值轴最小值 |
| `data-axis-y-max` | 主值轴最大值 |
| `data-axis-y-major-unit` | 主值轴主刻度单位 |
| `data-explosion` | 饼图爆炸（分离）程度 |
| `data-fill-missing` | 缺数策略字符串；**读写/换数贴皮会保留**；勿自造未文档别名 |
| `data-axis-x` | 分类轴**标题**文案 |
| `data-axis-x-type` | 分类轴类型；常见写 **`category`**（读写保留；勿猜 `date` 等未在本表出现的值当稳定契约） |
| `data-axis-x-format` | 分类轴数字/日期格式串 |
| `data-axis-x-tick-count` | 分类轴刻度数量相关 |
| `data-axis-x-tick-spacing` | 分类轴刻度间隔 |
| `data-axis-x-between` | `true`/`false`：刻度是否落在类别之间（between） |
| `data-axis-y` | 主值轴**标题**文案 |
| `data-axis-y-secondary` | 次值轴**标题**文案 |

另：轴上还有 **§3 后缀族**（`data-axis-x-*` / `data-axis-y-*` / `data-axis-y2-*`），与上表「标题/尺度」字段并存。

---

## 2. 轴后缀族（x / y / y2 全展开）

前缀三选一：`data-axis-x` | `data-axis-y` | `data-axis-y2`。  
下列 `{前缀}` 换成上三者之一，**属性名必须写全，禁止猜** `data-axis-font-color` 之类。

| 属性 | 取值 / 说明 |
|------|-------------|
| `{前缀}-visible` | 轴是否显示：`true` / `false`（次轴有无也听系列挂 `y2` 或本项） |
| `{前缀}-tick-font` | 刻度字体名 |
| `{前缀}-tick-color` | 刻度**字色** `#RRGGBB`（改轴字白色用这个） |
| `{前缀}-tick-size` | 刻度字号 |
| `{前缀}-tick-position` | 刻度标签位置：`none` / `next`（默认靠轴）/ `low` / `high` |
| `{前缀}-major-tick` | 主刻度线：`none` / `inside` / `outside` / `cross` |
| `{前缀}-minor-tick` | 次刻度线：同上 |
| `{前缀}-format` | 轴数字格式（**注意**：`data-axis-x-format` 与图级同名字段合一；y/y2 用本后缀） |
| `{前缀}-grid` | 该轴主网格：`true` / `false` |
| `{前缀}-grid-color` | 网格线颜色 |
| `{前缀}-line` | 轴线颜色；`none` = 无线 |
| `{前缀}-line-weight` | 轴线粗细 |

**速查（会话易错）：**

- X 轴字色 → `data-axis-x-tick-color`
- Y 轴字色 → `data-axis-y-tick-color`
- 次轴字色 → `data-axis-y2-tick-color`

---

## 3. 表头列属性（`<th>`，系列/类别）

| 属性 | 取值 / 说明 |
|------|-------------|
| `data-col` | **必填语义**：`category` 或 `value`（第一列常为 category） |
| （列标题正文） | `<th>` 内文本 = 系列名 / 类别列名 |
| `data-series-type` | 该列系列类型：与图级相同集合 `column` / `bar` / `line` / `pie`·`pie2d` / `pie3d`（混合图用；`pie` 只表饼族，2D/3D 听节点 `data-chart-type`） |
| `data-axis` | 挂轴：`y` 或 `y2`（规范写法）。兼容旧：`data-axis-y` / `data-axis-y2` 作布尔挂接 |
| `data-color` | 系列填色 `#RRGGBB` 或 `none` |
| `data-show-data-labels` | 本系列是否显示标签 |
| `data-show-value` | 本系列标签是否显示数值 |
| `data-show-percentage` | 本系列标签是否显示百分比 |
| `data-fill-gradient` | 渐变停靠编码（引擎 `EncodeGradient` 格式；分号分隔停） |
| `data-fill-angle` | 渐变角度 |
| `data-line` | 系列线色；`none` = 无线 |
| `data-line-weight` | 系列线粗 |
| `data-marker` | 标记样式：`none` / `circle` / `diamond` / `square` / `triangle` / `star` / `plus` / `x` / `dot` |
| `data-marker-size` | 标记大小 |
| `data-marker-color` | 标记线/边色 |
| `data-marker-fill` | 标记填色 |
| `data-label-position` | `center` / `above` / `below` / `left` / `right` / `outside` / `inside-end` / `inside-base` |
| `data-label-font` | 标签字体 |
| `data-label-size` | 标签字号 |
| `data-label-color` | 标签字色 |
| `data-label-format` | 标签数字格式串 |

`<td>` 为数据单元格，**不**挂上表 `data-*`（数值纯文本）。

---

## 4. 继承与开关（改皮必知）

- **单属性**：稿写了听稿；没写 → 换数时多从旧图白名单贴，不要靠猜。
- **图例**：关必须 `data-legend="none"`。
- **标签内容**：图级 `data-show-value` / `data-show-percentage` 会落到「列上未写」的系列；列上写了的以列为准。
- **饼图百分比**：`data-show-percentage="true"`，并建议 `data-show-value="false"`。**折线/柱线增长率等百分比样式**用 `data-label-format`（系列）或 `data-axis-y2-format`（次轴），**不要**写 `data-show-percentage`（饼图专用）。

---

## 5. 名称黑名单（不要猜这些）

| 错误猜测 | 正确写法 |
|----------|----------|
| `data-axis-font-color` / `data-axis-color` | `data-axis-x-tick-color` 等 |
| `data-legend="false"` | `data-legend="none"` |
| `data-data-label-type` | 已废除 → `data-show-value` / `data-show-percentage` |
| `data-plot-visible` | 用 `data-plot-color` / `data-chart-area-color` 的 `none` 等 |
| 任意未出现在本表的 `data-axis-*` / `data-label-*` | **禁止自造**；本表没有 = 引擎不认 |
