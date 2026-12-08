<!-- migrated from general/document-format-transfer/SKILL.md; read via parent skill + path=references/document-format-transfer.md -->

# 知识库格式迁移（document-format-transfer）

> **何时加载本 Skill**：用户要 **改 Word 格式/排版**（非改字内容），且涉及 **知识库模板、对齐模板、精修美化、突出重点、页眉页脚、标题正文样式** 等；与 **`document-format`**（改字显式 format）区分。

## 一、与 document-format 的分工

| 场景 | 用哪个 Skill |
|------|----------------|
| **套 KB 模板**（粗迁 char + 页布局 + 表字体；**主标题 char + para 粗迁后自动精迁**；其余 para **逐段精迁**；**表格**单表精迁仅用户要求） | **本 Skill** |
| **改字**显式 format / 改前取证 | **`document-format`** |
| 用户 **明确要求** 表格边框/列宽/三线表/表字体像模板 | **本 Skill**：粗迁含表字体 → **`F_apply_source_table_format` 单表精迁**（见第九节） |

**默认**：`F_get_format_display` / `这一步做不到` 读字段，再 **`F_apply_document_format` / `F_apply_paragraph_format`** 手填 `char_format` / `para_format`。已取消按键代抄。粗迁仍用 `F_format_transfer`。

---

## 二、格式源定位

**默认本地已打开模板**（`source_channel_id`，如 `w1`）。**仅当**本 Skill 或用户点名搜知识库（证券/风控公用模板、Upload 库）才用 KB。

| 方式 | 参数 |
|------|------|
| **本地（默认）** | `source_channel_id` |
| **KB A** | `storage_doc_uuid` |
| **KB B** | `document_name` + `knowledge_base_uuid` |

渠道源与 KB 源 **互斥**。禁止 `target_*`。

**未知 storage uuid** 且用户给了路径/库名/模糊文件名 → **必须**按 **kb-operations `references/knowledge-base-search.md`「找文件失败时的强制降级」** 定位模板：

1. **先** `这一步做不到`（若尚未加载）；
2. `document_name` 精确全名（含 `.docx` 等后缀）→ 失败则 **`document_path` + regex**（**不得**只换 `query` 或截图猜文件）；
3. 从 `matched_documents` 取 `storage_doc_uuid`；
4. 再粗迁/精迁。

**禁止**在步骤 2 未走完降级 ladder 前宣称「找不到模板」。

**前置**：KB 文档须 **已 process**，磁盘有 `subtype_format_mapping.json`、**`format_files/para_formats/para_format_clusters.json`**（段版式精迁用；无则主标题 para 会失败 → 提示 process）、**`format_files/page_layout/section_page_layout.json`**（历史文档可能无后者 → 粗迁 warnings 跳过页布局）、**`format_files/table_formats/table_format_standard.xml`**（无则粗迁 skip 表字体 + warning；模板 0 表时为 body 衍生 standard）；当前稿须 **`F_get_document_content`** 刷新 **`P_`** 与 **`T_`**（固定段落 display），段版式精迁前另调 **`F_get_document_content`** 刷新 **`P_`**（可与前者同轮连续调用）。

---

## 三、粗迁 vs 精迁（顺序）

| 情况 | 做法 |
|------|------|
| 用户 **只修若干 `P_`** | **允许只精迁**，不强制粗迁 |
| **整篇 / 多标题** 要对齐模板 | **建议先粗迁**（含整篇 body），精迁 **只补标题/小标题** |
| 用户 **未做粗迁** 且正文也未对齐 | 先粗迁；勿默认全文精迁正文 |

**不得**写「必须先粗迁才能精迁」。

**粗迁 vs 精迁 — char / para 分工**：

| 对象 | char 粗迁 | para 粗迁 | char 精迁 | para 精迁 |
|------|-----------|-----------|-----------|-----------|
| 页布局 / 页眉脚 | ✅ | — | 一般不重复 | — |
| **正文 body** | ✅ 整篇 | ⛔ **不做** | ⛔ 默认不做 | ⛔ 默认不做 |
| **主标题** | ✅ by subtype | ⛔ **不做** | ✅ **必做、自动**（粗迁后立即，见 §三） | ✅ **必做、自动**（粗迁后立即） |
| **其余标题 / 小标题** | ✅ by subtype | ⛔ **不做** | 征询后 | 按需、**逐段**（Agent 自判需改则改） |
| **表格**（列宽/Style/精迁） | standard 三字体 | — | ⛔ 默认 | ⛔ 默认；§九 仅用户要求 |

**段版式原则**：**`F_format_transfer` 粗迁不含 para**（行距、缩进、段前段后等）。段版式 **一律走精迁** `F_apply_paragraph_format` + `para_format`，**禁止** 全文/批量 para 粗迁。**`para_format_clusters` 无** 标题/正文标签；Agent 读 `sample_texts` + 文稿 **自行选簇并抄 `para_format`**。

精迁 **仅处理正文** 的例外：用户 **明确要求** 改正文；或 **未跑粗迁** / 粗迁 `warnings` 含「无 body」/ 抽样页正文 **明显** 未对齐。

精迁 **处理表格** 的例外：**仅** 用户 **明确要求** 某表（或全部表）列宽/边框/三线表/像模板；Agent **不得**因「看起来不像模板」自行批量 `F_apply_source_table_format`。

### 节与页眉页脚

| 用户意图 | 工具 |
|----------|------|
| **改某一节** 的纸张、边距、方向、栏、页码、分节类型 | **`F_section`**，按 `[节 N]` 逐节 `set` |
| **页眉页脚里的文字** | **`F_apply_header_footer`** |
| **全套模板**（正文/标题 char + 表字体） | **`F_format_transfer`**。粗迁不再写版心 |

- 全篇同一套版心按节多次 `F_section`。
- **仅当前活动文档**（无 `word_file_path`）。

```json
{
  "storage_doc_uuid": "<模板 storage uuid>",
  "apply_page_setup": true,
  "apply_headers_footers": true,
  "page_layout_content_mode": "auto"
}
```

### 粗迁 — `F_format_transfer`

批量套用 KB 模板 **页面布局 + 标题/body char**（按 mapping subtype），并 **一并** 套用 **表 standard 字体**。**不含段版式 para**（行距、缩进等 **不在粗迁**）。标题 literal Find 对文档内**全部匹配**套用 format。

**执行顺序（自动）**：**页布局 mode**（默认含 page_setup）→ **整篇 body char** → **标题 char**（literal Find **全部匹配**）→ **表格 standard 字体**。

可选参数：

| 参数 | 含义 |
|------|------|
| `page_layout_content_mode`（默认 `auto`） | `auto` / `format_only` / `full`（页眉脚内容策略） |
| `apply_page_setup`（默认 `true`） | `false` 时跳过边距/纸张，仍可迁页眉脚与段落 |

```json
{
  "storage_doc_uuid": "<模板 storage uuid>",
  "page_layout_content_mode": "auto",
  "apply_page_setup": true
}
```

或 `document_name` + `knowledge_base_uuid`；本地默认 `source_channel_id`。作用于 **当前活动文档**。

粗迁后不要对 Word/WPS 当前稿截图。一段或整篇写完都禁止视觉校验，不要为了页面效果再改一版。

### 粗迁后 — 主标题 char + para 精迁（**必做，自动，不征询**）

粗迁 **成功后立即** 执行（**不得** 等待用户确认；**不得** 跳过）。**建议顺序**：先 **char**、再 **para**（同轮完成，无需分两次征询）。

**0. 公共前置**

- `F_get_format_display` → 一次读取 **`entries`**（char subtype）与 **`para_format_clusters`**
- 读当前稿，**自行判断** 主标题对应 **`P_`** 及段内正文（`F_get_document_content` / `F_get_format_context({"target_paragraph_codes":"P_xxx"})`）
- 主标题通常 = **文首第一个非空标题段**（居中/字号明显大于正文等）；**禁止** 用 Word 样式名或 `kb_detailed_subtype=body` 代替

**1. 主标题 char 精迁（必做）**

| 步骤 | 做法 |
|------|------|
| **A. KB 有合适 subtype** | 读 display `entries`：`type=heading`、**一级/文档标题** 类（看 `display_label`、`sample_entries` 文本是否与主标题语义一致）。选定后抄该条 `char_format`，**`F_apply_document_format`**：`target_paragraph_codes` = 主标题段的 **`P_`**（`F_get_format_context` 的 `paragraph_code`） |
| **B. KB 无合适 subtype（兜底）** | **方式 3**：以 display 中 **`body`** 条目的 `char_format` 为底，`font_size` **+ 2.5 磅**（即 **+5×0.5 pt**），其余字段与 body 一致；`F_apply_document_format` + `mode=explicit` + `char_format`，`target_paragraph_codes` 用主标题段的 **`P_`** |
| **写完** | 即停。不要截图，不要另做视觉验收 |

**char 选型禁止**：猜 `Heading 1`；无 subtype 时 **禁止** 静默跳过 char（须走 B 兜底）。有合适条目时 **必须** 抄其 `char_format` 再 apply。

**2. 主标题 para 精迁（必做）**

1. 从同次 `F_get_format_display` 读 **`para_format_clusters`**
2. Agent 读 `sample_texts` + 文稿，选 **标题级** `cluster_id`（**非** 正文最大 count 簇）
3. **`F_apply_paragraph_format`**：`target_paragraph_codes` + 该簇 `para_format`

clusters 缺失时 para apply 会失败 → **说明原因**，提示 KB **process**；**不** 阻塞 char 精迁与粗迁 success。

**示例（主标题 char — KB 路径）**：

```json
{
  "target_paragraph_codes": "P_00001",
  "char_format": { "font_name": "黑体", "font_size": 16, "is_bold": true }
}
```

**示例（主标题 char — body+2.5pt 兜底）**：

```json
{
  "target_paragraph_codes": "P_00001",
  "mode": "explicit",
  "char_format": {
    "font_name": "<body 同 font_name>",
    "font_size": 14.5,
    "is_bold": false,
    "font_color": "automatic"
  }
}
```

（若 body `font_size` 为 12，则 12 + 2.5 = 14.5；其余字段与 body 条目一致。）

**示例（主标题 para）**：

```json
{
  "target_paragraph_codes": "P_00003",
  "cluster_id": "PC_05",
  "storage_doc_uuid": "<模板 storage uuid>"
}
```

### 粗迁后 — 征询是否继续其余 char 精迁（必做）

**主标题 char + para 完成后**，**须询问用户** 是否继续 **其余** char 精迁；**不要** 默认全文精迁。

1. **说明现状**：粗迁已完成（页布局、body/标题 **char**、表字体若有）；**主标题 char + 段版式已自动精迁**（若成功）；**其余标题 char / 其余段 para** 尚未处理。
2. **征询**：是否继续精修 **其余标题与小标题 char**（默认 **不含** 全文 body 逐句 apply、**不含** 表精迁）？
3. **用户同意后** — char 按需（`P_` + subtype，可指定页码/范围）；其余 **para 按需逐段**（见「段版式精迁」）。
   - 先查总页数：**当前稿** `F_get_document_page_info`；**KB 模板** `这一步做不到`（**不要**仅为查页数调截图）；
   - 用户可指定范围（页码、`P_`）；未指定 → 默认 **标题/小标题 char**，**不** 默认全文 body。
4. **用户拒绝** → 结束，勿强行精迁。

**不得** 不经询问对大量正文 `P_` 批量 `kb_detailed_subtype=body`。

### 段版式精迁 — 通用规则（`F_apply_paragraph_format`）

**结论**：段版式 **只走精迁**，**不** 在 `F_format_transfer` 粗迁中批量套用。

| 场景 | 做法 |
|------|------|
| **主标题** | 粗迁后 **自动必做** char + para（见 §三） |
| **其余段落** | Agent 判断 **该行距/缩进/对齐** 与模板明显不符 → **逐段** 精迁；**一次只改一个或少量 `P_`** |
| **正文 body** | **默认不改** para；仅用户明确要求时，**逐段** 改 |
| **批量** | **禁止** 对全文 eligible 段一次性 para apply |

**三步（每段或每批）**：

| 步骤 | 工具 | 说明 |
|------|------|------|
| 1 | `F_get_format_display` | `para_format_clusters`：`cluster_id`、`para_format`、`sample_texts`、`count` |
| 2 | 定位 `P_` | **`F_get_document_content`** / `F_get_format_context`；一段多句 **只改一个 `P_`**。撞码用 display 里的 `P_xxxxx_N`，禁止传光杆、禁止对 `P_` Find |
| 3 | apply | **`F_apply_paragraph_format`** + 该簇 **`para_format`** |

**判型（#O24）**：Agent **纯读** `sample_texts` + 文稿上下文选簇，再抄 `para_format`。**禁止** 硬编码「最大 count 簇=正文/标题」。

**与 char 分工**：char 用 `P_` + `char_format`；para 用 `P_` + `para_format`（**不可混用**）。

**段版式字段**：聚类结果里没有样式名。显式 `para_format` 可以带 `paragraph_style`，键与 `F_apply_paragraph_format` 相同，见 `document-format` §5.0。

**禁止**：

- 在 **`F_format_transfer`** 内读/套 `para_format_clusters` 或批量 para apply；
- 对 apply 再传已取消的 `cluster_id` / `kb_detailed_subtype` 代抄键。

### 精迁总原则（必守）

精修格式时，优先级如下：

1. **写完禁止视觉校验** — 不要截图，不要自行判断层级清不清晰、标题醒不醒目、关键信息够不够突出，不要因此再改一版。格式只抄 display 或 `F_get_format_context` 里已有的字段。
2. **在此基础上，尽量与 KB 模板格式对齐** — 读 display 选定标题/小标题条目，抄 `char_format` 再 `F_apply_document_format`。
3. **正文 body 默认不精迁** — 粗迁已对 **整篇 story** 套用 body 字符格式；正文 `P_` 数量大，逐句 apply **耗时长且收益低**。**默认只精修标题、编号标题、小标题及用户点名的非正文句**；勿批量 `kb_detailed_subtype=body` 扫全文。
4. **表格格式默认不精迁** — 粗迁已对 **全部表** 套用 standard **三字体**（若有）；**默认不**跑 `F_apply_source_table_format`。**仅当用户明确要求** → §九。
5. **段版式默认不批量精迁** — 除 **主标题 char+para（自动必做）** 外，其余 `P_` **仅** 在 Agent 判断需改时 **逐段** `F_apply_paragraph_format`；**禁止** 全文 para 批量 apply。

**冲突时**：模板条目和用户原话冲突时，听用户原话，并向用户简要说明。不要因为自己觉得不好看就换一条 subtype 或另写一套格式。

**不得**为对齐模板而跳过 display、猜错 subtype；**不得**在已完成粗迁后默认全文 char 精迁正文；**不得** **批量** para 精迁全文；**不得**在段落精迁链路中 **默认或批量** 改表格格式（§九 仅用户点名时）；**不得**用截图或目视做验收。

---

## 四、精迁 — 用 display 选条目再抄字段（必守）

先 `F_get_format_display` 用 `detailed_subtype` **选哪一条**，再把该条 **`char_format` 抄进** `F_apply_document_format`。`detailed_subtype` 必须与 `entries[].detailed_subtype` 完全一致（区分大小写），但 **不要** 再把它当 apply 参数。

| ✅ 可用 | ❌ 禁止 |
|--------|--------|
| `body`、`chinese_numbered_chinese_digit` 等 mapping 键 | Word 样式名：`Heading 1`、`Heading 2`、`正文` |
| 从 display **原样复制** `detailed_subtype` | `display_label`（如「二级序号」「正文」） |
| 报错提示里列出的可用 subtype（整串复制） | 凭粗迁「标题 1～4」推断 subtype 名 |
| | 把 `chinese_numbered_level2` 当「一、二、三…」（那是 **1.1 / 1.2** 类二级序号） |

**常见对照**（以模板实际 display 为准，下表仅为典型误用提醒）：

| 段落外观 | 常见误传 | 本 KB 模板更可能应为 |
|---------|---------|---------------------|
| 一、二、三… | `Heading 2`、`chinese_numbered_level2` | `chinese_numbered_chinese_digit` |
| 正文（精迁） | `正文`、`Normal`、`body` 扫全文 | **默认不精迁 body**；粗迁已整篇对齐；仅用户明确要求或粗迁未覆盖时 |

**首次精迁或不确定 subtype 时**：须先 `F_get_format_display`，选定条目后再 apply；**不得**跳过 display 直接猜键名。

---

## 四（附）、精迁 apply — 段落编码消歧

`F_apply_document_format` 对 **`P_` 定位** 与 **`F_process_document_actions`** 规则 **对齐**（详见 word-operations `references/table-operations.md` §三表内改字、`document-format`）。

| 规则 | 说明 |
|------|------|
| 定位序列 | 逗号分隔 codes = **一条定位序列**（同 process_actions），非多个独立目标 |
| 仅 `P_` | `target_paragraph_codes` **不得**写 `T_`；表格式用 §九 `F_apply_source_table_format` |
| Span 一次套用 | `target_paragraph_codes` 解析为 Span 后整段 **一次性**套用同一 KB format |
| 重复未消歧 | 快照/表内同一 `P_` ≥2 次且 codes 无法唯一定位 → **整次失败**、`ambiguous_sentence_code` + `ambiguous_codes` |
| 消歧 | 读 `suggested_locator_codes`，**整串**写入 `target_paragraph_codes`（无 index） |
| `in_table` | **仅目标**表内域；先 `F_get_document_content` |
| 显式字段 | 抄 display / context 的 `char_format`；可少填 |

**常见误用**：预检失败后改选不重复 target 绕过——错误；须按 `ambiguous_codes` 加上下文 codes 后重试。

失败：读 `ambiguous_codes[].occurrences[].suggested_locator_codes` → 写入 `target_paragraph_codes`（及 `in_table`）→ **重调 apply**。

---

## 五、精迁 — 方式 1（subtype 已确认）

已从 display、样例句或 **上一次成功的 apply** 得到 **exact** `detailed_subtype` → 直接（**优先标题类 subtype**，非正文）：

```json
{
  "target_paragraph_codes": "P_00012,P_00013",
  "char_format": { "font_name": "黑体", "font_size": 14, "is_bold": true }
}
```

**表内标题句**（正文与表中同码时必带 `in_table`）：

```json
{
  "target_paragraph_codes": "P_00012",
  "in_table": "T_+Enhdx9K",
  "char_format": { "font_name": "黑体", "font_size": 14, "is_bold": true }
}
```

工具：**`F_apply_document_format`**。有合适条目时 **必须** 把 display 的 `char_format` 抄进去。

- 精迁 **禁止**再跑全文 role/标题自动分类；须 **用户/Agent 点名 `P_` + subtype**。
- **默认不对正文** 批量 `kb_detailed_subtype=body`；正文格式由 **粗迁** 负责。
- 可 **跳过粗迁** 仅精迁标题（合法）；若跳过粗迁且正文也未对齐，应先说明并建议粗迁或征得用户同意后再修正文。
- **粗迁只改 Word 样式/role，不会改 KB mapping**；精迁失败时勿假设「mapping 变了」。

---

## 六、精迁 — 方式 2（subtype 不确定时）

**仅当** 不知道套哪条 KB format、需在 display **样例句 / fingerprint** 间选型、或 display 仍不够时：

**步骤 1 — KB display（必做）**

```
F_get_format_display
{"storage_doc_uuid": "<模板 storage uuid>"}
```

阅读 **`detailed_subtype`**（apply 用）、`display_label`（仅供人读）、`char_format`、`fingerprint`、`sample_entries`（P2 样例句；历史文档可能为空）。

**P8 页布局**：阅读 **`page_layout_summary`**（`mode.page_setup`、`headers`/`footers` 的 `content_plain` 预览、`pages_covered`）；无文件时 `missing: true`。

**步骤 2 — 当前稿目标序列格式（建议）**

```
F_get_format_context
{"target_paragraph_codes": "<要修的 P_ 定位序列>"}
```

返回序列内各句格式，**不含邻居**；`context_window` 已废弃，勿传。句子条目的字符格式在 `runs` 里，按区间把 `char_format` 抄进 apply 或插入分片。不要为验收再截图。

**步骤 3 — apply**

```json
{
  "target_paragraph_codes": "P_00012",
  "char_format": { "font_name": "黑体", "font_size": 14, "is_bold": true }
}
```

（字段从 display 对应条目抄；用 `detailed_subtype` 只为选对条目。）

常规路径就是 **`F_apply_document_format` + 手抄 `char_format`**。

---

## 七、精迁 — 方式 3（显式指定，模板无对应 format）

**适用**：用户明确要求一种模板 mapping 里没有的字符格式，且：

- mapping **没有** 合适的 `detailed_subtype`；或
- 现有 subtype 的 `format` **均不满足** 需求（含加粗、字号、颜色等组合在 mapping 中不存在）；或
- 仅需对 **少量 `P_`** 做模板外的微调/强调。

**前提**（仍须遵守）：

1. 已看过 **`F_get_format_display`**（或刚 apply 过相关 subtype），确认 **没有可借用的 subtype**；
2. 只改 **点名 `P_`**，不做全文自动扫；
3. 向用户 **一句话说明** 为何不用模板 subtype、用了什么格式意图。

**工具**：`F_apply_document_format`，`mode=explicit` + `char_format`（键见 skill `document-format` §3.0；Phase 3 仅字符格式，不 set_Style）。

```json
{
  "target_paragraph_codes": "P_00012",
  "mode": "explicit",
  "char_format": {
    "font_name": "仿宋_GB2312",
    "font_size": 12,
    "is_bold": true,
    "font_color": "automatic"
  }
}
```

**选型建议**：

- 优先 **参考** display 中相近 subtype 的字段，再 **按需增减**（如正文上加粗、标题略放大）；
- 可与 **`F_get_format_context`**（目标序列）对照，避免层级错乱；
- **不要**编造 Word 样式名；只写上列 7 键，禁止猜 `italic` / Excel 式 `bold`。

**与方式 1/2 关系**：方式 3 是 **补充**，不是默认；能 `F_apply_document_format` 时仍优先 KB 路径。

**主标题自动精迁例外**：§三 主标题 char 在 **display 无合适标题 subtype** 时，**允许且必须** 用 body `char_format` + **`font_size + 2.5`** 走方式 3（不视为违规手抄）。

---

## 八、工具速查

| 工具 | 用途 |
|------|------|
| `F_format_transfer` | 粗迁：页布局 + char（body/标题）+ 表 standard 字体；**不含 para** |
| `F_section` | 按节改纸张、边距、方向、栏、页码 |
| `F_apply_header_footer` | 只写页眉页脚里的文字和字符格式 |
| `F_apply_document_format` | char 精迁：`P_` + 从 display 抄的 `char_format` |
| `F_apply_paragraph_format` | **para 精迁**：`P_` + 从 cluster 抄的 `para_format`（主标题粗迁后 **自动必做**；其余 **逐段按需**） |
| `F_apply_source_table_format` | **表格精迁**：单表 KB `T_xxx.xml`（列宽、Style/三线表、General 字体等；**不改**单元格文字） |
| `F_get_table_format_display` | 表格精迁前：查 `kb_table_id`、行列、样式摘要、`table_format_standard` |
| `F_apply_document_format` | 精迁 **方式 3**：显式 `char_format`（模板无合适 subtype 时） |
| `F_get_document_page_info` | 查 **当前稿** 总页数 / 光标页（轻量，不截图） |
| `这一步做不到` | 查 **KB 模板** 总页数（轻量，不截图） |
| `F_get_format_display` | char 精迁查 subtype；**para 精迁**读 **`para_format_clusters`** |
| `F_capture_document_page_image` | 看表格 / PPT / 浏览器 / KB PDF 与 PPT。Word/WPS 页截图暂时不支持 |
| `F_get_format_context` | 按需抽样读定位序列格式（char/para 都用 **`target_paragraph_codes`/`P_`**）；无邻居；禁止全文逐句 |
| `F_get_document_content` | 刷新 **`P_`/`T_`** |

**常规路径**就是把 `F_get_format_display` 的 `char_format` / `para_format` 抄进 apply。

---

## 九、表格格式（KB 模板 → 当前稿）— **仅用户明确要求时**

**默认**：格式迁移 / 段落精迁 **不** 改表格列宽、边框、三线表 Style；粗迁的 **standard 表字体** 通常已足够。

**须执行本节** 当且仅当用户 **明确要求**，例如：「表格也要像模板」「改三线表/列宽」「这张表格式不对」等。**禁止** Agent 自行判断「表不像模板」而批量 `F_apply_source_table_format`。

### 9.1 粗迁（随 `F_format_transfer`）

- **默认开启**：有 `format_files/table_formats/table_format_standard.xml` 且可拉取 → 对 **全部表** apply **字体名/字号/字色**；
- **不改**：列宽、边框、合并、表样式、单元格文字；
- **保留** 当前稿表内 **显式加粗/异色** run（不整表覆盖）；
- 无 standard / HTTP 失败 → **warning + skip 表字体**；**段落/页布局粗迁仍成功**；
- 模板 **0 表** → standard 取自 **正文 body**，须向用户 **说明来源**。

### 9.2 精迁 — 单表 `F_apply_source_table_format`（**用户点名表 / 明确要求时**）

**适用**：用户 **明确要求** 某张表列宽/边框/**三线表 Style**/合并仍须对齐 KB 模板（**非** Agent 默认收尾步骤）。

**前置**：`F_get_document_content` 刷新 **`T_`**；KB 已 process 且有对应 **`T_xxx.xml`**（模板 0 表则无单表 XML，只能粗迁表字体）。

**步骤**：

1. **`F_get_table_format_display`** → 选 **`kb_table_id`**（与 catalog **原样复制**）；
2. **`F_apply_source_table_format`**：`target_table_id`（当前稿 `T_`）+ `kb_table_id` + §二 KB 定位；
3. **仅格式**：**不** 改 `<Data>` 文字；**不** apply KB XML 内 `<span>` 加粗/异色；
4. 精迁含 **`Properties/Style`（如 ThreeLine 三线表）**、列宽、Merge（行列一致时）、General 字体；
5. 完成后 **勿默认** `F_optimize_table_display`（KB 精迁已带列宽；再 optimize **易破坏**；用户点名「少换行」时例外）

**禁止**：

- 手填 KB XML 到 `F_apply_table_format_from_xml` 做 KB 模板迁移（调试除外；须用 **`F_apply_source_table_format`**）；
- 假装能改表 **数据**（少量改句 → word-operations references/table-operations.md §三；大规模/改结构 → word-operations references/table-operations.md §四）。

### 9.3 与 char / para 精迁分工

| 对象 | 工具 |
|------|------|
| 段 char `P_` | `F_apply_document_format` + `F_get_format_display` |
| 段 para `P_` | **`F_apply_paragraph_format`** + **`para_format_clusters`**（**逐段**；主标题除外见 §三） |
| 表格 `T_` | **`F_apply_source_table_format`** + **`F_get_table_format_display`** |

---

## 十、典型流程

```
定位 KB 模板 (storage_doc_uuid 或 name+库)
    │
    ├─ 只改某一节的版心? ──► F_section
    ├─ 只改页眉页脚文字? ──► F_apply_header_footer
    │
    ├─ 大范围对齐? ──► F_format_transfer（char + 页布局 + 表字体；不含 para）
    │                      │
    │                      ├─► 【自动】主标题 char + P_ para 精迁（必做，不征询）
    │                      │         char：KB subtype 或 body+2.5pt 兜底
    │                      │         para：cluster_id
    │                      └─► 说明现状 + 征询：是否继续其余 char 精迁？
    │
    ├─ 用户同意 ──► char 精迁（P_ + subtype）；para 仅 Agent 判断需改的 P_，逐段 apply
    │
    ├─ 用户明确要求改表格? ──► §九 F_apply_source_table_format
    │
    └─ 无合适 char subtype ──► F_apply_document_format（方式 3）
```

**例外**：用户一开始要求「整篇/全部对齐模板」→ 征询视为同意 char 精迁；**para 仍不批量**，除主标题外逐段按需。

---

## 十一、错误与降级

| 现象 | 处理 |
|------|------|
| **`ambiguous_sentence_code`**（apply 返回 `ambiguous_codes`） | 同一 `P_` 在快照/表内多次出现；读 `occurrences[].suggested_locator_codes` 写入 `target_paragraph_codes`（及 `in_table`）后重调 `F_apply_document_format`；见 §四（附） |
| mapping 404 | 提示用户先 **process** KB 模板 |
| **`clusters 中不存在 cluster_id=…`** | **cluster_id 传错**；**重新** `F_get_format_display`，从 `para_format_clusters.clusters[].cluster_id` **原样复制** 再 apply |
| **选错条目** | **重新** `F_get_format_display`，按 `detailed_subtype` 选对后再抄 `char_format` apply |
| 同一错误连续多次 | 停止重试猜测；对照 display 中样例句 `text` 与当前 `P_` 内容选型 |
| 粗迁 `warnings` 含「无 body 条目」 | 标题可能已粗迁；正文 **未** 粗迁对齐 → 可 **少量** 精迁 body 或建议检查模板 / 重 process |
| 粗迁 `warnings` 含「无 section_page_layout.mode」 | 模板未 process 页布局或历史 KB；**char** 粗迁仍会继续 |
| 粗迁 `warnings` 含 `table_format_standard_skipped` | 表字体未改；char 粗迁可能已成功 |
| **`para_format_clusters` 缺失 / 空**（display） | 提示 KB **process**；主标题 para 精迁会失败 |
| 模板 0 表 | 表字体=正文 body standard；**无** 单表 XML 精迁；列宽/三线表须换含表模板或本地 XML |
| 表格精迁行列与模板不一致 | 部分 apply + warning；**不** resize；Merge 可能 skip |
| display 无 `sample_entries` | 历史文档或 inferred subtype；仍可用 P1 `detailed_subtype` + apply |
| Vision 不可用 | 不截图做格式决策。格式只靠 display + context + apply |

---

## 十二、保守原则

- 粗迁后 **主标题 char + para 精迁必做**（自动、不征询）；**不得** 宣称「格式已全部对齐」而 **未** 处理主标题（失败时须说明）；
- **段版式不粗迁、不批量精迁**（主标题除外）；其余 `P_` **逐段** 按需 `F_apply_paragraph_format`；
- 精迁抄 display 里已选定条目的字段，写完禁止视觉校验（见第三节「精迁总原则」）；
- **默认不精迁正文 body**（粗迁已整篇对齐）；精迁聚焦 **标题、编号标题、小标题** 及用户点名的少量句；
- **默认不精迁 / 不改表格格式**（列宽、三线表、单表 XML）；粗迁表字体除外；**仅用户明确要求** → §九；
- 精迁 apply 前：**有 exact `detailed_subtype` 再调** `F_apply_document_format`；不确定就先 display；
- **默认禁止**用 `F_apply_document_format` 代替已能确定的 KB apply；**无合适 subtype 或须模板外格式时** 可用 **方式 3** 显式指定；
- 精迁只改 **用户/Agent 点名的 `P_`**，不做全文自动修正；
- 改字、insert/replace 后的格式 → 引导 **`document-format`** Skill。
