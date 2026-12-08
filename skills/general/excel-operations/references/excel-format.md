# Excel 静态格式 / 条件格式字段全表

读法：改区域格式前读本文件；**禁止猜键名**。  
真源：`SpreadsheetFormatParse.TryParseFormatObject`、`SpreadsheetConditionalFormatTypes.TryParseRule`。  
未写出的键 = 不改。颜色是对象，不是色串。开关只写 `"1"` / `"0"`，不写布尔。

活图 ChartConfig 字段见 `word-operations` → `references/chart-config-attrs.md`（Excel 活图 **Data 绑单元格，禁止 Rows**）。

---

## 1. `F_apply_excel_format` / `F_get_excel_format` — `format` 对象

键和值跟 spreadsheetml。只写要改的组。读出来只含非默认的键，可以抄回来再套。`font.name` 和 `font.sz` 始终留下，空白格也写。

### 1.1 旧键整次拒绝

写了下面这些键，整次失败，表不动。错误里会写出该用的新键。

| 旧键 | 改用 |
|------|------|
| `font_name` | `font.name` |
| `font_size` | `font.sz` |
| `bold` | `font.b` |
| `font_color` | `font.color` |
| `number_format` | `numFmt.formatCode` |
| `fill_color` | `fill.fgColor`（纯色再加 `patternType` 为 `solid`） |
| `column_width` | `col.width` |
| `row_height` | `row.ht` |
| `horizontal_align` | `alignment.horizontal` |
| `vertical_align` | `alignment.vertical` |
| `border.*.color` 写成色串 | 颜色对象 `{ "rgb": "#RRGGBB" }` |

### 1.2 颜色对象

四选一：`{ "rgb": "#RRGGBB" }`、`{ "theme": 1, "tint": -0.25 }`、`{ "indexed": 64 }`、`{ "auto": "1" }`。`tint` 可省略，范围 -1 到 1。`theme` 是 0～11。WPS 表格写不了字体颜色的 `tint`：`font.color` 带了非 0 的 `tint` 时整次失败，表不动。填充色和边框色的 `tint` 可以写。Excel 的字体色调可以写。

### 1.3 `font`（字符）

| 键 | 值 |
|----|----|
| `name` | 字体名 |
| `sz` | 磅，正数 |
| `b` / `i` / `strike` / `outline` / `shadow` | `"1"` 或 `"0"` |
| `u` | `single`、`double`、`singleAccounting`、`doubleAccounting`、`none` |
| `vertAlign` | `baseline`、`superscript`、`subscript` |
| `color` | 颜色对象 |

`scheme`、`family`、`charset`、`condense`、`extend` 这个宿主写不了，写了整次失败。WPS 表格也写不了 `outline` 和 `shadow`，带了这两项就整次失败。Excel 的空心和阴影可以写。

### 1.4 `fill`

| 键 | 值 |
|----|----|
| `patternType` | `none`、`solid`、`mediumGray`、`darkGray`、`lightGray`、`darkHorizontal`、`darkVertical`、`darkDown`、`darkUp`、`lightHorizontal`、`lightVertical`、`lightDown`、`lightUp`、`lightGrid`、`gray125`、`gray0625` |
| `fgColor` / `bgColor` | 颜色对象 |

纯色底写 `patternType` 为 `solid`，再写 `fgColor`。`gradientFill` 这个宿主写不了。`darkGrid`、`darkTrellis`、`lightTrellis` 还没有映射，写了失败。不要和 `patternType` 同时写 `gradientFill`。

### 1.5 `border`

边：`left`、`right`、`top`、`bottom`、`diagonal`。每一边是对象，有 `style`，可选 `color`。`style` 为 `none` 时不要写颜色。只改写了的边。

`style`：`none`、`thin`、`medium`、`dashed`、`dotted`、`thick`、`double`、`hair`、`mediumDashed`、`dashDot`、`mediumDashDot`、`dashDotDot`、`mediumDashDotDot`、`slantDashDot`。

`diagonalUp`、`diagonalDown` 是 `"1"` 或 `"0"`。`diagonal` 的线型写到值为 `"1"` 的那条上。

### 1.6 `alignment`、`numFmt`、`protection`、`quotePrefix`

| 组 | 键 | 值 |
|----|----|----|
| `alignment` | `horizontal` | `general`、`left`、`center`、`right`、`fill`、`justify`、`centerContinuous`、`distributed` |
| `alignment` | `vertical` | `top`、`center`、`bottom`、`justify`、`distributed` |
| `alignment` | `textRotation` | 0～180 的整数 |
| `alignment` | `wrapText` / `shrinkToFit` | `"1"` / `"0"` |
| `alignment` | `indent` | 非负整数 |
| `alignment` | `readingOrder` | `0`、`1`、`2` |
| `numFmt` | `formatCode` | 格式码。常规写 `General`。空串非法 |
| `protection` | `locked` / `hidden` | `"1"` / `"0"` |

`quotePrefix`、`alignment.relativeIndent`、`alignment.justifyLastLine` 这个宿主写不了。

水平居中写 `alignment.horizontal` 为 `center`。垂直居中写 `alignment.vertical` 为 `center`。

### 1.7 `col`、`row`

作用在 `range` 盖住的列、行上。`col.width` 是字符宽，不是磅。`row.ht` 是磅。

| 组 | 键 | 值 |
|----|----|----|
| `col` | `width` | 正数，字符宽 |
| `col` | `customWidth` / `bestFit` / `hidden` / `collapsed` | `"1"` / `"0"` |
| `col` | `outlineLevel` | 0～7 |
| `row` | `ht` | 正数，磅 |
| `row` | `customHeight` / `hidden` / `collapsed` | `"1"` / `"0"` |
| `row` | `outlineLevel` | 0～7 |

`col.phonetic`、`row.ph`、`row.thickTop`、`row.thickBot` 这个宿主写不了。行高不是格子的属性。WPS 表格的列 `outlineLevel` 可以写，它按当前级别逐级编组，不直接改列的 `OutlineLevel`。

读出：不超过 40 格逐格返回，并附上该行、该列的非默认 `row` / `col`。更大按列返回，`format` 不含 `row`，不一样的格子在 `diff_addrs`。超过 100 行 × 40 列或 1000 格失败。

---

## 2. `F_apply_excel_conditional_format`

这期条件格式不改成上面的新键，仍用下面这三键。

### 2.1 请求顶层

| 键 | 说明 |
|----|------|
| `sheet` | 工作表名 |
| `range` | A1 区域 |
| `action` | `list` / `add` / `replace_all` / `clear` |
| `rule` | `add` / `replace_all` **必填**；`list`/`clear` **禁止**带 rule |

### 2.2 `rule` 对象

| 键 | 何时 | 说明 |
|----|------|------|
| `type` | 必填 | `cell_value` 或 `formula` |
| `format` | 必填 | 见 §2.3（至少一项外观） |
| `operator` | `cell_value` | `greater` / `greater_or_equal` / `less` / `less_or_equal` / `equal` / `not_equal` / `between` / `not_between` |
| `formula1` | `cell_value` | 必填 |
| `formula2` | `between` / `not_between` | 必填 |
| `formula` | `type=formula` | 必填（公式串） |

### 2.3 条件 `rule.format`（子集，勿抄静态全表）

**仅允许：**

| 键 | 说明 |
|----|------|
| `fill_color` | `#RRGGBB` |
| `font_color` | `#RRGGBB` |
| `bold` | bool |

三者至少写一项。

**明确禁止**（写了会报错）：`number_format`、`column_width`、`row_height`、`border`、`font_name`、`font_size`、`horizontal_align`、`vertical_align`。

---

## 3. 示例

静态：

```json
{
  "font": { "name": "微软雅黑", "sz": 11, "b": "1", "color": { "rgb": "#000000" } },
  "fill": { "patternType": "solid", "fgColor": { "rgb": "#FFF2CC" } },
  "border": { "bottom": { "style": "thin", "color": { "rgb": "#000000" } } },
  "alignment": { "horizontal": "center", "vertical": "center" },
  "numFmt": { "formatCode": "0.00%" },
  "col": { "width": 14 },
  "row": { "ht": 20 }
}
```

条件（大于 0 标红字）：

```json
{
  "type": "cell_value",
  "operator": "greater",
  "formula1": "0",
  "format": { "font_color": "#FF0000", "bold": true }
}
```
