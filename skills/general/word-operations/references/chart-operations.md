<!-- migrated from general/chart_operations/SKILL.md; read via parent skill + path=references/chart-operations.md -->

# 图表操作（chart-operations）

图表编号为 **`C_` 前缀**（与 `F_get_document_content` 中 `<Chart id="C_xxx">` 一致）。  
**选图仅 `by_id` + `chart_id`**；**禁止** `by_context` 或其它选图方式。  
**已取消**：`F_select_and_analyze_document_content` — **勿调用**。

表格为 `T_` / 表内 `P_`，见 **`table-operations`**。  
**边界**：Matplotlib/SVG 插入的是普通图片（`<image id="I_xxx">`，返回 `image_id`），**不是**本 Skill 的 Word Chart；勿对 `I_` 调 extract/apply/delete chart，删 `I_` 用 **`F_delete_image`**。默认美观数据图见 **`这一步做不到`**。  
**PPT/WPP 页上原生图**走 `F_read_ppt_html` / `F_apply_ppt_html`（chart 节点内嵌 `<table>` + 样式 `data-*` / `th` 属性），不是本 Skill 的 `C_`，也不要插图冒充。

**ChartConfig 元素/属性全表（写 XML 前必读，禁止猜名）**：

```
调用 skill 工具，name 为 word-operations，再按其资源根读取 references/chart-config-attrs.md
```

## 与表格对称 — 「改数据」为何图表用 XML（必读）

| 维度 | 图表（本 Skill） | 表格（`table-operations`） |
|------|------------------|----------------------------|
| 对象编号 | `C_` | `T_`；表内段 `P_` |
| 改格式 | `F_extract_chart_xml` / `F_apply_chart_from_xml` `scope=format` | `F_apply_table_format_from_xml` / KB 工具 |
| **改数据（结构不变）** | **`extract/apply` `scope=data`**（XML + CSV） | **扁平工具**：行值读写、 `process_actions` + `paragraph_codes` |
| 小规模改已有文字 | **无**（图无段级码） | `F_process_document_actions` + `in_table` + `paragraph_codes` |
| 补空槽 | **无**（须 apply data 或 §四） | getContent 空格码 + `F_process_document_actions` 填格 |
| 改结构 | `F_delete_chart` → 完整 XML → `F_create_chart_from_xml` | `F_delete_table` → 完整 XML → `F_create_table_from_xml` |

### 为什么图表改数据可以直接用 XML？

图表没有表格的 **合并格、嵌套子表、格内多句编码** 等问题。数据形态固定：

- **系列（列）** × **每系列数据点（行）** + **类别轴标签**
- `DataTable` 用 **CSV（`DataFile`）或扁平 `<Rows>`** 即可表达，结构规整

因此大模型可以稳定地：

1. `F_extract_chart_xml` `scope=data` 查看当前 `Header` / `Rows`
2. 用 Python 生成 CSV 或编辑 XML
3. `F_apply_chart_from_xml` `scope=data` `mode=full` 整表换数

引擎校验 **系列数、每系列点数** 与现图一致；不一致则 `chart_data_structure_mismatch`，须走 §四 删图重建。

### 为什么表格已有对象改数据不用 XML？

表格 XML 含 **Merge、列宽、嵌套表** 等，`<Data>` 槽位与屏幕格子 **非简单矩形对应**。让大模型增量改已有表的 Data XML **极易破坏合并与排版**，也难以理解拓扑。

故表格日常改数走 **扁平化**：

- 格子纯文本（空或非空）→ 行值 `read_row_values` / `apply_row_values`（不想改传 `<keep/>`）
- 格内某句 / 删插 → `process_actions` + `paragraph_codes` + `in_table`
- 仅 **新建** 或 **删表重建** 时才写 **完整** Table XML（通常由 Python/CSV 生成 Data，而非手改复杂 Merge）

**勿**对已有复杂表套用「像改图表一样 extract Data XML → 手改 → apply」— 表格侧对应工具已下线。

**混排文档**：插图后光标常在图后，紧接建表可不传 `position`；见 `table-operations` 开篇说明。

---

## 零、已有图表 — 先判任务

改已有图时 **必须先分流**，路径工具不同、**禁止混用**：

```
用户要改已有图
    │
    ├─ 只改格式（类型/标题/坐标轴/图例/颜色等，系列数值不变）
    │     └─ §二 extract scope=format → 编辑 → apply scope=format
    │
    ├─ 只改数据（系列数/点数不变，换数值或类别标签）
    │     └─ §三 extract scope=data（可选）→ Python/CSV → apply scope=data mode=full
    │
    ├─ 格式 + 数据都要改（结构不变）
    │     └─ extract scope=all 或分别 format+data → 编辑 → apply scope=all 或先 data 再 format
    │
    └─ 大规模改结构（增删系列、改数据点个数、apply 不支持的类型变更）
          └─ §四 F_delete_chart → 完整 XML → F_create_chart_from_xml（不传 position）
```

| 任务 | 典型信号 | 走哪节 |
|------|----------|--------|
| 折线改柱图、改标题/轴标签、改配色 | 「图改成柱状」「标题改成…」 | **§二** |
| 换数据但系列数、每系列点数不变 | 「把数据换成去年」「更新 CSV」 | **§三** |
| 同时改样式和数据（结构不变） | 「换数据并改成柱图」 | §二+§三 或 `scope=all` |
| 增加/删除系列、改点数、整图重做 | 「从 3 个系列变 5 个」「多一个月的数据点」 | **§四** |

**全局禁止**：

- 用 `F_apply_chart_from_xml` `scope=data` **改变系列数或每系列点数**（引擎拒绝，`chart_data_structure_mismatch`，**零写入**）→ **§四** 删图重建
- 用 `F_apply_chart_from_xml` `scope=format` **指望改数据**（format 不动 Values）
- 用 `by_context` 或其它非 `by_id` 选图
- 调用 `F_select_and_analyze_document_content`

**结构不一致时**：`F_apply_chart_from_xml` 失败且 Error 含 **`chart_data_structure_mismatch`** → 勿强行 apply → 走 **§四**。

---

## CSV 数据文件约定（必读）

**大模型只需关心裸文件名**，不必关心存储路径；路径映射与同步由引擎完成。

| 环节 | 你只传/只写 | 引擎自动 |
|------|------------|----------|
| Python 输出 | `open("xxx.csv", "w")` 写在 **脚本同级目录**（`这一步做不到` 工作目录） | 按文件名同步与解析 |
| ChartConfig | `<DataFile fileName="xxx.csv" .../>` | 同上 |
| 读文件 | `F_read_file` 的 `filename="xxx.csv"` | 同上 |
| 建图/改数 | XML 中 `fileName` 与上表一致 | 同上 |

**必须遵守**：

- Python **直接** `open("文件名.csv")` 写在脚本同级目录；与 `table-operations` 取数约定相同
- XML / 工具参数里 **只写裸文件名**（如 `company_monthly_data.csv`），**禁止**带路径（如 `./xxx`、`subdir/xxx.csv`）
- `DataFile` 的 `fileName` **必须与 Python 输出的 basename 完全一致**
- `这一步做不到` 成功后 **必须先** `F_read_file` 确认 CSV 可读，再 `F_create_chart_from_xml` / apply

**禁止**：

- 在文件名或 `fileName` 中带目录路径
- 写「搬文件」类脚本手工同步路径（说明应用 `open("xxx.csv")` 直接写脚本同级）
- 未 `F_read_file` 验证就建图

```python
# 正确
with open("company_monthly_data.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerows(data)
print('{"csv": "company_monthly_data.csv"}')

# 错误 — 勿在文件名中带路径
csv_path = os.path.join("some_folder", "company_monthly_data.csv")  # 禁止
```

---

## 坐标轴（格式 XML）

| 元素 | 含义 | 默认 |
|------|------|------|
| `<AxisX Title="…"/>` | **X 轴标题**（类别轴旁） | 无 |
| `<AxisY><Title>…</Title></AxisY>` | **Y 轴标题**（数值轴左侧） | 无；**≠** 图例/系列列名 |
| `<AxisX BetweenCategories="true\|false"/>` | 类别在刻度**之间** vs 刻度**线上** | 柱形 `true`，折线 `false` |

图例文字来自 `<Column>系列名</Column>`，不要与 `AxisY/Title` 混用。次轴标题用 `<AxisY2><Title>`。

---

## 一、图表新建和插入

请按照以下步骤操作：

**第一步看文章**  
调用 `F_get_document_content` 看一下文章。

**第二步确定插入位置**  
通过文本搜索，调用 `F_find_position` 确定插入位置。用户未说明时，默认在光标处（`F_create_chart_from_xml` **不传** `position`），无需再向用户确认。

**第三步确定展示形式**

1. 用 `F_write_file` 写 ChartConfig 格式文件；数据优先 `<DataFile fileName="xxxx.csv" hasHeader="true" delimiter="," encoding="UTF-8"/>`（`fileName` 为裸文件名，见上文 **CSV 数据文件约定**）
2. 根据格式文件思考最终 CSV 形态（类别列 + 各系列列；饼图见格式文件约定）；`Type` 用合法值（`column`、`line`、`pie3d`）

**第四步取数和做数据分析**  
**必须用 Python 拉数并生成 CSV**（禁止用 `这一步做不到` 把大量 JSON 读进对话）：

1. **接口取数**：先 `这一步做不到` 看「数据量与方式选择」，再用 `F_write_file` + `这一步做不到` 拉数，CSV **`open("xxx.csv")` 输出到脚本同级目录**  
2. **知识库文件取数**：`这一步做不到` 拿 `matched_documents[].storage_doc_uuid` → `import kb_file_api` → `read_excel(storage_doc_uuid)` / `read_csv(storage_doc_uuid)` → 分析 → **`open("xxx.csv")` 输出到脚本同级目录**（**禁止** `open("xxx.xlsx")` 读 KB 源文件）

**第五步数据的展示**

1. 用 `F_read_file` 检查格式文件与 CSV（有效数字、百分数、系列列名等）
2. `F_create_chart_from_xml` 展示；**记下返回的 `data.chart_id`（`C_`）**

**第六步（可选）**  
`F_get_document_content` 确认 `<Chart id="C_xxx">` 与上一步 `chart_id` 一致。

---

## 二、已有图表 — 改格式

**原则**：`scope=format` **只改外观与图表类型（COM 范围内）**，**系列数值不变**（抽样对比 Values）。

### 2.1 步骤

1. **定位**：`F_get_document_content` → 记下 `chart_id`（`C_` 开头）
2. **（可选）现状**：`F_extract_chart_xml`  
   - `chart_selection`: `{ "type": "by_id", "chart_id": "C_xxx" }`  
   - `scope`: `format`（输出 **不含** `DataTable`）  
   - `save_to_file` 默认 `true`，落盘 `chart_format_C_xxx_*.xml`
3. **编辑**：改 XML 或 `F_write_file`（`Type`、`Title`、`Axis*`、图例等）
4. **套用**：`F_apply_chart_from_xml`  
   - `chart_id` + `filename` 或 `xml_content`  
   - `scope`: `format`
5. **（建议）**：`F_get_document_content` 确认图仍在且 `chart_id` **未变**

extract **只读**，不触发 checkpoint；apply 纳入 checkpoint，失败可 `F_restore_document_checkpoint`。

---

## 三、已有图表 — 改数据

适用：行列 **结构不变**（系列个数、每系列数据点个数与现图一致），只换数值或类别标签。

**为何用 XML 而非「扁平行值」**：图表数据是规整矩阵，无合并格；见开篇 **「改数据为何图表用 XML」**。表格因 Merge 复杂而用行值/`P_`，**图表不要模仿表格的改数路径**。

### 3.1 步骤

1. **定位**：`F_get_document_content` → `chart_id`
2. **（可选）摸底**：`F_extract_chart_xml` `scope=data` — 查看当前 `Header` / `Rows` 结构（**仅内联 Rows**，不含 `DataFile`）
3. **准备数据**：**Python 生成 CSV** → **`open("xxx.csv")` 保存到脚本同级目录**（与新建图相同，见 **CSV 数据文件约定**）
4. **写 XML**：ChartConfig 中 `DataTable` 写 **`DataFile fileName="xxx.csv"`**（推荐）或内联 `<Rows>`；`Header` 系列数须与现图一致
5. **套用**：`F_apply_chart_from_xml`  
   - `chart_id` + `filename` 或 `xml_content`  
   - `scope`: `data`  
   - `mode`: `full`（**仅此模式**）
6. **（建议）**：`F_get_document_content` 确认 `chart_id` **不变**

### 3.2 失败与分流

| 错误 | 含义 | 做法 |
|------|------|------|
| `chart_data_structure_mismatch` | 系列数或点数与现图不一致 | **§四** 删图重建，勿重复 apply |
| `chart_data_file_not_found` / CSV 不存在 | 文件名不一致，或 Python 未在脚本同级写出该文件 | 改 Python 为同级 `open("xxx.csv")`；`fileName` 与之一致；`F_read_file` 验证后再 apply |
| `chart_csv_parse_error` | CSV 格式错误 | 修正 CSV 后重试 |

---

## 四、已有图表 — 大规模改结构

适用：增删系列、改每系列数据点个数、apply 不支持的图表类型变更、整图换结构。

**原则**：`F_apply_chart_from_xml` **不能** resize 系列/点数 → **删旧图，写完整 XML，新建图**（新 `C_`）。

### 4.1 步骤

1. **摸底**：`F_get_document_content` 记下旧 `chart_id`（删前 mutating 流程 **自动 checkpoint**）
2. **（可选）留档**：`F_extract_chart_xml` `scope=all` 保存当前格式+数据参考
3. **删除旧图**：**`F_delete_chart(chart_id)`** — 阅读返回 `message`（图已删、**光标停留在被删图原开头处**）
4. **写完整 XML**：`F_write_file` — 含 `Type`、`Title`、`Axis*`、**完整 `DataTable`**（`DataFile` 或 `Rows`）；数据量大时用 Python 写 CSV + `DataFile`
5. **重建**：**`F_create_chart_from_xml(filename)`** — **不传 `position`**（删图后光标已在原图开头）
6. **（建议）**：`F_get_document_content` 获取 **新** `C_`（与旧 id 不同）

### 4.2 与其它节的分工

| 变更类型 | 做法 |
|----------|------|
| 只改标题/轴/类型/配色，数据不动 | **§二** |
| 只换数据，系列数与点数不变 | **§三** |
| 格式+数据，结构不变 | §二+§三 或 `scope=all` |
| 增删系列、改点数、整图重做 | **§四** |

---

## 五、工具对照

| 目的 | 工具 |
|------|------|
| 认图 / 刷新 `C_` | `F_get_document_content` |
| 新建图 | `F_write_file` → `F_create_chart_from_xml`（记下 `chart_id`） |
| 导出格式 | `F_extract_chart_xml` `scope=format` |
| 导出数据 | `F_extract_chart_xml` `scope=data` |
| 导出全部 | `F_extract_chart_xml` `scope=all` |
| 套用格式 | `F_apply_chart_from_xml` `scope=format` |
| 套用数据 | `F_apply_chart_from_xml` `scope=data` `mode=full` |
| 套用格式+数据 | `F_apply_chart_from_xml` `scope=all` |
| 删除已有图 | **`F_delete_chart`**（光标在原图开头，读 `message`） |
| 大规模改结构 | **`F_delete_chart`** → 完整 XML → **`F_create_chart_from_xml`**（不传 position） |
| 检查文件 | `F_read_file` |
| 定插入点（新建时） | `F_find_position`（用户指定位置时） |

**选图参数示例（extract）**：

```json
{
  "chart_selection": { "type": "by_id", "chart_id": "C_abc12345" },
  "scope": "format",
  "save_to_file": true
}
```

**套用示例（apply data）**：

```json
{
  "chart_id": "C_abc12345",
  "scope": "data",
  "mode": "full",
  "filename": "chart_data_C_abc12345.xml"
}
```

---

## 六、常见错误

| 错误做法 | 正确做法 |
|----------|----------|
| 用 apply data **增删系列或改点数** | **§四** 删图 + 完整 XML 重建 |
| 用 apply format **改数值** | **§三** `scope=data` |
| 对图用表格式 `read_row_values` / `P_` replace | **无此能力**；用 extract/apply 或 §四 |
| 删图后 `create` 仍传 `position` | 删图后 **不传** `position`（光标已在原图开头） |
| 用 `by_context` 选图 | 仅 **`by_id` + `chart_id`** |
| Python 在文件名中带路径 | **`open("xxx.csv")` 写脚本同级**；XML/工具只传裸文件名 |
| `Type` 写 `column_clustered` / `bar` / `pie` | 用 `column`、`line`、`pie3d`；旧词与 PPT 超集类型失败 |
| 未 `F_read_file` 就建图 | `这一步做不到` 成功后先读 CSV 确认存在 |
| mismatch 后反复 apply 同一 XML | 改结构走 **§四** |
| 调用 `F_select_and_analyze_document_content` | 用 `F_get_document_content` 认 `C_` |
