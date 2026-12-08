<!-- migrated from general/data_provenance/SKILL.md; read via parent skill + path=references/data-provenance.md -->

# 数据溯源（data-provenance）

## 一、先清再建（必读，最重要）

文档上已有引用时，`F_apply_data_provenance` **直接失败**，不写、不建检查点。要换一批或删光，必须先清除。

有引用时段末是 `原文。[n]\r`，清掉 `[n]` 后再读编码才回到原码。

| 规则 | 说明 |
|------|------|
| 先清再建 | 已有引用 → `F_clear_data_provenance` → `F_get_document_content` → 再用这次的码 `apply` |
| 没有引用也要清 | 清除直接成功，正文不动，操作列表不新增。可以每次先清再写 |
| 一次传 **本批全部** `items` | 段 + 表 + Chart + 普通图片。`items` 仍须 ≥ 1 |
| **不支持追加** | 禁止在已有引用上再 `apply`；禁止 `items=[]` 当清除 |
| 上标编号 | `[1][2]…` 按本批 `P_` 顺序从 1 起 |

**正确流程：**

1. `F_clear_data_provenance` — 删光或确认本来就没有
2. `F_get_document_content` — 只用这次的 `P_` / `T_` / `C_` / `I_`
3. （可选）`F_get_data_provenance` — 确认 `has_provenance` 为假
4. **一次** `F_apply_data_provenance(items=本批全部)`

**禁止：** 带着旧引用硬 `apply`；用还带着 `[n]` 时抄的码；手改 Word 参考区/角标。

**删光且不新建：** 只调用 `F_clear_data_provenance`。

## 二、展示规则

| 锚点 | 展示 | 编号 |
|------|------|------|
| `P_` 段落 | 段末上标 `[n]` + 文末「参考数据来源」；书签在定位序列**末段** | `[1][2]…` 仅数 `P_` |
| `T_` 表格 | 表下 **一行或多行** `* source`（`sources[]`） | 无 `[n]` |
| `C_` Chart | Chart 下 **一行或多行** `* source`（`sources[]`） | 无 `[n]` |
| `I_` 图片 | 普通图片下 **一行或多行** `* source`（`sources[]`） | 无 `[n]` |

参考文字：**灰色（`wdColorGray50`）+ 倾斜**（工具写入；标题「参考数据来源」**不**灰斜，D36/D37）。

## 三、`source` 类型（只填字段，不写路径）

| type | 填什么 | 用于 |
|------|--------|------|
| `file` | `file`、`data_source`、`title` | 会话工作区文件 |
| `web` | `title`、`url` | 网页 |
| `data_fetch` | `data_source`、`description` | iFind 等 |
| `kb` | `storage_doc_uuid`、`title` | 知识库（系统拼 kb 名+文件名） |
| `text` | `text` | 兜底 |

**入参形态：**

- **`P_` 段落** → 该项用 **`source`**（单个对象）
- **`T_` / `C_` / `I_` 表/Chart/图片** → 该项用 **`sources`**（数组，≥1 条、**≤20 条**，硬限制）

禁止在参数里写 `sessions/`、绝对路径。

**表 / Chart / 图片多条示例：**

```json
{
  "anchor": { "code": "T_data01" },
  "sources": [
    { "type": "file", "file": "a.csv", "data_source": "iFind", "title": "序列 A" },
    { "type": "kb", "storage_doc_uuid": "...", "title": "行业模板" }
  ]
}
```

→ 表下连续两行 `* …`，不占段落 `[n]`。

## 四、工具

| 工具 | 用途 |
|------|------|
| `F_clear_data_provenance` | 清除全部引用。没有引用也成功 |
| `F_apply_data_provenance` | 仅在没有引用时写入本批全部项 |
| `F_get_data_provenance` | 只读当前列表 |

写入前：先清除，再 `get_document_content` 拿编码；`items` ≤50；已有引用则失败且不写。

**定位由插件内部完成**：Agent 只传 `anchor.code`。正文用 `P_` / `P_xxxxx_N`，不要传 `S_`。书签落在序列**末段**。**禁止** `index`。图对象编码取决于画图方式（位图 → `I_`，Word Chart → `C_`），以 get / insert 返回为准，勿按报告块名（如 C1）写死。勿在对话中自行推算 Range。
