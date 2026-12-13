---
name: document-format
description: >-
  改字须显式 char_format；只对你觉得需要的落点抽样 F_get_format_context，禁止全文逐句读格式。
  写完禁止视觉校验。当前稿段版式用 P_。用户点名改格式时才 F_apply_document_format。
  字体和样式只从格式工具拿，不要解压文档或用终端、Python 读 xml。
  在用户插入/替换文字须指定格式、或改行距缩进时使用。
  不含知识库模板粗迁/精迁、对齐 KB 模板、页眉页脚（见 word-operations `references/document-format-transfer.md`）。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# 文档格式策略（document-format）

抄字体、字号、样式只用 `F_get_format_context` 和 `F_document_style`。抽不到就用默认宋体/12 开写。不要解压文档，不要读 `styles.xml` 或 `document.xml`，不要用终端或 Python 打开这份稿找格式。

## 一、产品分界（强制显式格式）

| 操作 | 文字工具 | 格式 |
|------|----------|------|
| **replace / insert** | `F_process_document_actions` / from_file | **调用时必须**带 `format.char_format`；缺则该条失败且不写字 |
| **delete** | 同上 | 无格式要求；定位与 replace 一样写 `original`（也认 `deletion` / `target`） |
| 用户点名改格式 | — | `F_apply_document_format`。字段来自已抽样或用户原话 |

**已取消**：客户端自动 inherit、BodyFormat 写入兜底、`format_warning`、`body_format_ready`。

## 二、标准流程（定格式再改字；读格式只抽样）

**渠道前提**：`channel_id` 只用 `F_list_open_channels` 返回的短号，不要编造。没有打开的渠道时先 `F_open_document`。多文档时用返回的短号，或 `F_switch_default_channel`。

```text
1. F_get_document_content（编码；不是读格式）
2. 需要抄稿内样式时：F_get_format_context **一次 items** 抽你即将写入、且样式还不知道的少数落点
   （例如 1 段正文 + 1 段标题，可与不连续代表段落放在同一数组）。同类 fingerprint 复用，不要对全稿每个 P_ 各打一次。
   一项只有 target_paragraph_codes；不连续由工具拆开。不要传 S_ / target_codes。段中图或图表用 display 里的切码 `P_xxxxx_a` / `_b` / `#1`，没有光杆就不要传光杆；套到的是这一截。
3. 把 char_format 抄进 detail.format（可少填）：
   - 对照抽样结果：{"format":{"char_format":{…}}}
   - **默认不要抄 `background_color`**，除非用户明确要某种具体底色
   - 稿内无正文可抄、或已经够用默认：宋体 / 12 / 不加粗（也不带 `background_color`）
4. F_process_document_actions / F_*_document_from_file（每条带 format）
5. 写完即停。一段或整篇都禁止视觉校验：不要截图，不要目视判断叠字、出界、疏密、标题是否醒目，不要因此再改一版。禁止 `F_export_ppt_slide_image` / `F_analyze_*` / `F_capture_document_page_image` 看文字稿。
```

**禁止**：填模板 / 长文写入前把文档每个句子、每个段落都 `F_get_format_context` 一遍。读格式不是读正文；正文已在 `F_get_document_content`。用户催「直接写」时停止取证，用已有抽样或默认 `char_format` 开写。

- 任一条 replace/insert 缺 format → 该条失败；同批其它条可成功。顶层 `batch_outcome` 写明全部成功、部分成功或全部失败。部分成功里点名的条已经在稿上，不要重发。
- 全部成功和部分成功的回包 `document_content` 就是当前段落编码。下一批改字抄这里的 `P_`，不要为了刷新编码再调 `F_get_document_content`。第一次读文仍用 `F_get_document_content`。
- **段末 `\r`**：工具**不会**自动补。写 `insert` / `new`（或 from_file 的 txt）时先看落点前后文；若新内容应自成一段、或后面原文应从新段起，须在文本末尾加上 `\r`；同一段内续写或替换则不要加。段与段之间只用单个 `\r`，默认不要 `\r\r`。
- **禁止**先纯文字再指望客户端补格式。
- **同锚一条**：同一落点要多段，用一条 `insert`/`new`，段与段 `\r`。同一落点要换样式：`insert`/`new` 用数组，每项 `{text, format}`（每片 format 必填）。不要对同一 `codes` 写多条 insert（会插反、且重复定位）。**不要**先插入再逐条 `F_apply_document_format`。用户点名要改的格式才用 `F_apply_*`，字段来自抽样或用户原话，不用于看完页面后的纠偏。不同落点才一次调用里放多条动作。后续省略 `target` 仅兼容光标续写，不是换格式的主路径。

## 三、format 写法

### 3.1 process_actions detail

```json
{
  "type": "replace",
  "detail": {
    "original": { "paragraph_codes": "P_00006" },
    "new": "新句子。",
    "format": { "char_format": { "font_name": "宋体", "font_size": 12, "is_bold": false } }
  }
}
```

```json
{
  "type": "delete",
  "detail": {
    "original": { "paragraph_codes": "P_00006" }
  }
}
```

```json
{
  "type": "insert",
  "detail": {
    "target": { "paragraph_codes": "P_00010" },
    "insert": "插入句。",
    "format": {
      "char_format": { "font_name": "宋体", "font_size": 12, "is_bold": false }
    }
  }
}
```

同一落点换样式（一条、一个 target，每片必带 format）：

```json
{
  "type": "insert",
  "detail": {
    "target": { "paragraph_codes": "P_00010" },
    "insert": [
      {
        "text": "标题\r",
        "format": { "char_format": { "font_name": "宋体", "font_size": 12, "is_bold": true } }
      },
      {
        "text": "正文\r",
        "format": { "char_format": { "font_name": "宋体", "font_size": 12, "is_bold": false } }
      }
    ]
  }
}
```

只认 `char_format`。可以少填。句、段分片写上之后，客户端对这一片 `Font.Reset()`，再套这次写明的键，最后补浅黄。没传的开关、字体名、字号、字色回到段落样式，不必为了防止继承上一片而逐片补 `false`。要上标就在那一片写 `is_superscript: true`。几何码整格写入不 Reset，只套写明的键和浅黄。浅黄标记仍补。`highlight_color_index`、`no_proofing`、下划线线型 `underline`、底纹边框等对象键不补。套格式工具只套传入键，不 Reset。读结果里始终有这 10 个键，默认值也在：`font_name`、`font_size`、`font_color`、`background_color`、`is_bold`、`is_italic`、`has_underline`、`has_strikethrough`、`is_superscript`、`is_subscript`。其余键只有偏离默认才出现，抄读结果时不要把没出现的键当成 false 再写回去。句子的读结果是 `runs`：按顺序的格式区间，每项是这段 `text` 和它的 `char_format`。抄写时按区间拿 `char_format`。整句只有一种格式时，`runs` 里只有一条。某一区间的 `highlight_color_index` 为 `wdYellow` 时，同级会多一句 `highlight_note`：这层黄可能是插入或替换自动加上的突出显示，用来标出写入位置，不要当成异常格式。`highlight_note` 不是格式键，不要抄进 `char_format`。写字工具成功后，回复用户时照回包 `message` 说明新字标记：点明属性和颜色，说明这是给用户标出新修改的文字，不用去除，不要再清掉。

### 3.0 `char_format` 白名单（禁止猜键名）

真源：`CharFormatCatalog.ApplyOrder`。未列键静默丢弃。常用仍是字体、字号、加粗；其余键只在需要时写。值为 `default` 时忽略大小写，读出该键的文档默认，用现有套用写成直接格式。直接层仍保留这个键。缺键不改。`false` 仍是直接写成不加粗。布尔键只接受 `true`、`false`、`0`、`1`、`-1`，其它字符串不写，记入 `format_warnings`。若因此没有可写字段，整次失败。改字时 `background_color` 若解析成 `automatic`，现有写字仍会把它写成浅黄。

| 键 | 类型 | 说明 |
|----|------|------|
| `font_name` | string | 字体名。写入 `Name` 与 `NameFarEast` |
| `font_size` | number | 磅 |
| `font_color` | string | `#RRGGBB` 或 `automatic` |
| `background_color` | string | 字符底纹。**写字**时缺省或 `automatic` = 浅黄；**套格式**缺键不改已有底纹，`automatic` 去掉底纹。抄邻居默认不带此键 |
| `is_bold` | bool | 加粗 |
| `has_underline` | bool | 有则单线，无则无线 |
| `has_strikethrough` | bool | 删除线 |
| `name` / `name_ascii` / `name_far_east` / `name_bi` / `name_other` | string | 各字体槽。与 `font_name` 同现时以这些键为准 |
| `size_bi` | number | 复杂文种字号 |
| `bold_bi` / `is_italic` / `italic_bi` | bool | 复杂文种加粗、斜体、复杂文种斜体 |
| `color_index` / `color_index_bi` | string | 调色板字色枚举名 |
| `text_color` | object | `rgb`、`type`、`object_theme_color`、`brightness`。有主题色时按主题色写回 |
| `underline_color` / `diacritic_color` | string | `#RRGGBB` 或 `automatic` |
| `underline` | string | 下划线线型枚举名。与 `has_underline` 同现时以本键为准 |
| `double_strikethrough` | bool | 双删除线 |
| `is_superscript` / `is_subscript` | bool | 上标、下标。同为 true 时上标后写，留下上标 |
| `shadow` / `outline` / `emboss` / `engrave` | bool | 阴影、空心、阳文、阴文 |
| `small_caps` / `all_caps` | bool | 小型大写、全部大写 |
| `emphasis_mark` | string | 着重号枚举名 |
| `scaling` / `spacing` / `position` / `kerning` | number | 缩放、间距、位置、字距 |
| `disable_character_space_grid` | bool | 不按网格对齐字符 |
| `ligatures` / `number_form` / `number_spacing` / `stylistic_set` | string | OpenType 枚举名 |
| `contextual_alternates` | bool | 上下文替代项 |
| `shading` | object | `texture`、`background_pattern_color`、`foreground_pattern_color` |
| `borders` | object | `outside_line_style`、`outside_line_width`、`outside_color` |
| `fill` | object | `visible`、`transparency`、`fore_color` |
| `glow` | object | `radius`、`transparency`、`color` |
| `line` | object | `visible`、`weight`、`transparency`、`dash_style`、`fore_color` |
| `reflection` | object | `type`、`transparency`、`size` |
| `text_shadow` | object | `visible`、`type`、`transparency`、`offset_x`、`offset_y`、`fore_color` |
| `highlight_color_index` | string | 突出显示。无则为 `wdNoHighlight`。读到 `wdYellow` 时看同级 `highlight_note`：可能是插入或替换自动标记，不要当成异常格式 |
| `language_id` / `language_id_far_east` | string | 校对语言枚举名 |
| `no_proofing` | bool | 不检查拼写或语法。WPS 通道写入这个键时整次直接报错，说明不支持 |
| `fit_text_width` | number | 适应宽度，磅。`0` 关掉 |

颜色对象字段：`rgb`、`type`、`object_theme_color`、`brightness`。嵌套对象只认上表字段。某个键写失败时整次仍成功，该键出现在返回的 `format_warnings`。

不支持这 5 个：`hidden`（藏起来后正文编码读不到）、`animation`（docx 留不住）、`three_d`、`character_style`、`character_width`。传入也当未知键丢掉。

**不要写** Excel 的 `bold` / `fill_color`，也不要把 `alignment` 放进 `char_format`（对齐走段版式 `para_format`）。斜体用 `is_italic`。完整键名以本表为准。

### 3.2 from_file

顶层同样传 `format`（required），语义同上。

## 四、用户点名改格式：F_apply_document_format

用户点名要改的字符格式才用。字段来自已抽样或用户原话。**不能**代替改字时的 `detail.format`。写完不要为了验收再调。

- 一次套多种格式：传 `items`。每项一个 `char_format`，加上 `target_paragraph_codes`。一项最好是同一 seg 里的连续码。不连续会按当前快照拆开再套，中间空档不套格式。
- 只改一处时仍可传顶层 `target_paragraph_codes` + `char_format`（一条定位序列 → 整段 Span 一次性套用同一格式）
- 只改段中一截时，`target_paragraph_codes` 仍是这个 `P_`，`text` 抄对应区间的 `text`。这段里同一段字有多处时，`text` 写成 `{ "value", "index" }`，`index` 是这段里的第几次（从 1 起）。
- 只认 `char_format`（`mode=explicit` 可省略）
- **撞码段改下划线/加粗**：传 `P_xxxxx_N`，落到该段 Range 再套 char。**禁止**删另一处来消歧，**禁止**对段落存文 Find
- 不要传 `S_` / `target_codes`
- **禁止** `index` / `indexes`；不要传 `in_table` 入参

**explicit 示例（多句 Span 同格式）**

```json
{
  "target_paragraph_codes": "P_00005,P_00006",
  "mode": "explicit",
  "char_format": {"font_name": "微软雅黑", "font_size": 11, "is_bold": false}
}
```

**撞码段只改一处（下划线）**

```json
{
  "target_paragraph_codes": "P_00003_1",
  "char_format": {"has_underline": true}
}
```

### 4.1 段落编码消歧

逗号分隔 codes = **一条定位序列**（同 process_actions），非多个独立目标。整串在 display 中恰好匹配 1 次。

- **`P_`**：撞码在 paragraph display 写成 `P_xxxxx_N`，须原样传入；禁止传已撞码的光杆 `P_`；禁止对段落存文 Find。多码须 display 连续，再分段落号合并 Range。
- 不要传 `S_`。

## 五、段落版式（P_，非 KB）

改行距/缩进/段前段后：`F_get_format_context`（`target_paragraph_codes`）→ `F_apply_paragraph_format` + `para_format`。多种版式用 `items`，每项一个 `para_format` 和一段连续 `target_paragraph_codes`；不连续会拆开，空档不套。  
撞码段改下划线/加粗/字体：`F_apply_document_format` + `P_xxxxx_N` + `char_format`（不要删另一处）。  
`P_` 按字符序落到 Word 段，禁止 Find。

### 5.0 `para_format` 白名单（禁止猜键名）

真源：`ParaFormatCatalog`。可只填要改的键，缺键不改稿上已有值。读结果里没有的键是默认值（左对齐、单倍行距、零缩进、正文样式都不返回），抄去套用时不要把缺键补成默认。值为 `default` 时忽略大小写，读出该键的文档默认，用现有套用写成直接格式。直接层仍保留这个键。`paragraph_style` 不认 `default`，套样式走样式工具。`inherit` 不改。`left`、`0` 仍是直接写入这些值。布尔键只接受 `true`、`false`、`0`、`1`、`-1`，其它字符串不写，记入 `format_warnings`。

| 键 | 说明 |
|----|------|
| `alignment` | `left` / `center` / `right` / `justify` / `distribute` / `justify_med` / `justify_hi` / `justify_low` / `thai_justify`。`inherit` 不改对齐 |
| `left_indent` / `right_indent` | 左右缩进，磅 |
| `first_line_indent` / `hanging_indent` | 首行 / 悬挂，磅。同时出现时只写悬挂 |
| `space_before` / `space_after` | 段前 / 段后，磅 |
| `line_spacing_rule` | `single` / `1.5` / `double` / `at_least` / `exact` / `multiple` |
| `line_spacing` | 与 rule 成对。倍数或磅，听 rule |
| `paragraph_style` | 段落样式名。同一次里先套样式，再写其余键 |
| `outline_level` | 大纲级别枚举名，如 `wdOutlineLevel1` |
| `baseline_alignment` / `reading_order` / `textbox_tight_wrap` | 枚举名 |
| `character_unit_left_indent` / `character_unit_right_indent` / `character_unit_first_line_indent` | 缩进，字符。首行负值是悬挂 |
| `line_unit_before` / `line_unit_after` | 段前 / 段后，行 |
| `space_before_auto` / `space_after_auto` | 自动段距 |
| `mirror_indents` / `auto_adjust_right_indent` / `disable_line_height_grid` | 镜像缩进、自动右缩进、不与网格对齐 |
| `widow_control` / `keep_with_next` / `keep_together` / `page_break_before` | 孤行控制、与下段同页、段中不分页、段前分页 |
| `no_line_number` / `hyphenation` | 取消行号、断字 |
| `far_east_line_break_control` / `word_wrap` / `hanging_punctuation` / `half_width_punctuation_on_top_of_line` | 中文换行 |
| `add_space_between_far_east_and_alpha` / `add_space_between_far_east_and_digit` | 中文与英文、数字的间距 |
| `collapsed_by_default` | 默认折叠 |
| `shading` | `texture`、`background_pattern_color`、`foreground_pattern_color` |
| `borders` | 边：`top` / `bottom` / `left` / `right` / `horizontal`。每边 `line_style`、`line_width`、`color` |
| `tab_stops` | 数组。传入就换掉全部自定义制表位。空数组表示清空。每项 `position`、`alignment`、`leader` |
| `list` | 编号和项目符号。见下 |
| `drop_cap` | 首字下沉。`position` 为 `none` / `drop` / `margin`，另有 `lines`、`font_name`、`distance`。只影响这一段 |

`list`：`kind` 取 `none` / `bullet` / `number` / `outline` / `picture_bullet`。`level` 从 1 起。`continue_previous: false` 表示另起一份。`number_style`、`number_format`、`start_at`、`bullet_char` 写在列表级上，同一份列表的各段一起变。`picture_path` 是图片项目符号的文件。`list_string` 只读，是界面上的编号或标记，不能写成指定的序号。

`line_spacing_rule` 与 `line_spacing` 常成对写出。

## 六、insert 锚点

| 模式 | 字段 | 落点 |
|------|------|------|
| 句 | `codes` | 句后 |
| 段 | `paragraph_codes` | 段后 |
| 表 | `table` | 表后 |
| Chart | `chart`（`C_`） | Chart 后 |
| 图片 | `image`（`I_`） | 普通图片后 |
| 开头 | `position: "start"` | 正文最前 |
| 省略 target | — | 当前光标 |

写 `insert`/`new`/`.txt`：分段用单个 `\r`；默认禁止 `\r\r`。

**填表格式模板**：表行 `<tr r>`、格 `<td r c>`。`T_…_r_c` 是单元格几何码。真空格 `[T_…-start][EMPTY][T_…-end]`（`[EMPTY]` 不是正文）；读文编码时完整格整 seg 仍不唯一则中间可有原文。对几何码 insert 与 replace **都是写这一格**，不是插到格后；delete 一条几何码 **清空该格**。对题目段 insert 仍接到标题后面（本格）。填空扫 `[EMPTY]` 再抄几何码（优先 replace）；一格一条。几何码禁止 `F_get_format_context`，写入用默认宋体/12。见到歧义无法操作标记不要对该码 process_actions。

## 六（续）、空文档 / 首段写入

`F_get_document_content` 几乎只有空 `P_`、无实质正文时：

- **正确**：`insert` + `target: {"position":"start"}` + `format`。禁止用 `target` 锚空段。
- 不要省略 target 当开头，不要请用户移光标。写完首块后，下一块可省略 target（光标已在段末）。
- 字符串字段名是 **`insert`**。replace 才用 `new`。insert 写 `new` 会被客户端丢掉（`total_actions=0`）。
- 空段没有可抄格式。用默认 `char_format`。

```json
{
  "type": "insert",
  "detail": {
    "target": {"position": "start"},
    "insert": "标题或首段。\r",
    "format": {
      "char_format": {"font_name": "宋体", "font_size": 12, "is_bold": false}
    }
  }
}
```

有实质正文后再用 `target` + `paragraph_codes` / `table` / `chart` / `image`。

## 七、保守原则

- **写入必须**带 `format.char_format`；**读格式可选、按需**：只抽你还没见过的样式。
- 一次 `F_get_format_context` 用 `items` 覆盖你需要抄的落点，不是「全稿每句各调一次」。一项里的逗号码最好连续（消歧用）；不连续由工具按快照拆开，空档不读。
- 有可参考格式 → 对照返回值抄进 `char_format`，同类复用。
- 要正文且稿内全是标题、空稿、或抽样已够 → 用默认 `char_format`（宋体 / 12 / 不加粗）。
- **不要**省略 format；**也不要**为了「不确定」而扫完全文才写字。

## 八、样式

稿上的套用用 `F_document_style_apply`：`list_spans` 列出每一截，正文不列，会自己读文。一截盖住整段时写成 `target_paragraph_codes`，不带 `text`；只盖住半段时同一个 `P_` 加 `text`。`apply` 套用，`clear` 断开套用。样式定义用 `F_document_style`：`list_styles` 列出全部样式，`customize` 改定义或新建。样式定义不能删。不改 display。目录用 `F_toc`，这两个工具不做目录。display 里的 `[目录域 ewC_…]` 是目录编号。列出、套用、断开都可以落在一条几何码 `T_表_r行_c列` 上，不能和 `P_` 写在同一项。

`clear` 只断开整截落在删除范围里的样式连接，不删样式定义，也不清直接格式。带 `text` 时删除范围是那几个字。`all` 只断正文，页眉、页脚、文本框不动。断完后只返回原来套了样式的那些字符串，以及它们现在的字符格式。已经是正文、又没有另套字符样式的，不算。

`structure` 对内置的 12 个是 `title` / `subtitle` / `heading_1`…`heading_9` / `body`，其余用样式自己的名字（列表段落、超链接、引用）。大纲级别只是段落格式里的一项，不改这个名字。

`scope` 不再决定套整段还是套几个字。只占几个字时带 `text`，交给统一定位收窄。

套用时字符样式和段落样式分开看。先清掉这一侧已写上的直接格式，再写样式。

段落样式套到定位碰到的整段。只盖住半截也套这一整段。跨过段界时，碰到的每一段都套。

字符样式只改定位范围盖住的字。盖住整段就改这一段的字，只盖住半截就只改这一截。有链接字符样式就连上。没有链接时，先清直接字符格式，再把样式上写下的文字格式写到这些字上。正文没有链接字符样式，几个字只清，不另写字符样式。

只有段落样式时不改字符。只有字符样式时不改段落。

`clear` 的全文清仍用 `all`。按定位圈窗口先不能用。

自定义：写了文字格式时，段落样式和链接字符样式同时写同一套。稿里还没有字符样式就补一条并连上。只有段落格式或只有文字格式只改那一条。新建必须 `create=true` 且带 `name`。带了文字格式就存双份；只有段落格式，或两边都没传，只建段落样式；只有文字格式只建字符样式。同名已有就失败，不覆盖。没写的键不进样式。要写双份但字符样式或链接没写成，新建整段删掉，修改则撤掉这次写入、原样式还在。Word 中系统内置的标题 1 到标题 9 不允许改大纲层级，其它样式可以改。

## 九、按格式搜索

`F_search_document_format` 在正文上比最终格式。`kind` 为 `character` 或 `paragraph`。`query` 每项是 `attr` 加一条正则，多条时 `match` 写 `and` 或 `or`。

字符命中收 `P_`，只盖住一段的头或尾时带 `text`。段落命中收一个 `P_`。读文没写进故事流的段没有 `P_`，格式即使命中也不返回。

不论多少条都导出。字符文件是 `format_search_character.json`，段落文件是 `format_search_paragraph.json`。100 条及以下，回包里的条目和文件相同。超过 100 条，回包只有路径和条数。用 Python 改文件里要写入的节点，再把 `path` 交给对应套用工具。路径和条目不能一起传。字符文件交给 `F_apply_document_format`，段落文件交给 `F_apply_paragraph_format`。

`F_get_format_context` 在现有最终层旁边给 `format_layers`。字符：`direct` 是段落样式自己的字符格式再盖这一截直接写的；`style` 是数组，先段落链接再字符链接，每条有 `name`、`link` 和这一套样式写下的键；`final` 与 `char_format` 相同。段落：`direct` 是写在这一段上的段落格式；`style` 始终一条，`paragraph_style` 是样式名，没写样式时是「正文」；`final` 与 `para_format` 相同。按 `P_` 读。不要传 `S_`。
