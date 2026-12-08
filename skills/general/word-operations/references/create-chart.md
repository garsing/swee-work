<!-- migrated from general/create_chart/SKILL.md; read via parent skill + path=references/create-chart.md -->

# 创建图表（create-chart）

本 Skill 为 **Word 原生 Chart** 兼容入口。

| 场景 | 走哪里 |
|------|--------|
| **默认新建数据图**（更好看 / annotate / 报告默认出图） | **`这一步做不到`** + `F_insert_image`（返回 `image_id`/`I_`，非本 Skill 的 `C_`） |
| 用户明确要可编辑 Word Chart / 改已有 `C_` | 本 Skill → `references/chart-operations.md` |
| PPT/WPP 页上原生图 | `F_read_ppt_html` / `F_apply_ppt_html`（不是本 Skill） |
| 无数据绑定示意图 | `create-diagram` |

新建/改已有 Word Chart 的完整工作流见 **`references/chart-operations.md`**：

```
调用 skill 工具，name 为 word-operations，再按其资源根读取 references/chart-operations.md
```

写 ChartConfig 前必须读属性全表（禁止猜名、禁止套 PPT `data-*`）：

```
调用 skill 工具，name 为 word-operations，再按其资源根读取 references/chart-config-attrs.md
```

---

## 新建图表（§一 摘要）

若用户**明确要求 Word 原生可编辑图**，可按下列步骤执行（细节与边界见 `references/chart-operations.md` §一）：

1. `F_get_document_content` 看文档
2. **位置**：用户未说明时 `F_create_chart_from_xml` **不传** `position`（光标处）；需定点时用 `F_find_position`
3. `F_write_file` 写 ChartConfig；数据推荐 `<DataFile fileName="xxx.csv" hasHeader="true" delimiter="," encoding="UTF-8"/>`（**只写裸文件名**；CSV 路径约定见 `references/chart-operations.md` **CSV 数据文件约定**）
4. **Python 拉数并生成 CSV**：`open("xxx.csv")` **写在脚本同级目录**；勿用 `这一步做不到` 灌大量 JSON；接口取数先读 `data-fetch` Skill
5. `F_read_file` 检查格式文件与 CSV（**建图前必须**）
6. `F_create_chart_from_xml` — **记下返回的 `data.chart_id`（`C_`）**

---

## 已有图任务

| 任务 | 读 `references/chart-operations.md` |
|------|-------------------------|
| 只改格式（标题、轴、类型、配色） | **§二** |
| 只改数据（系列数/点数不变） | **§三** |
| 增删系列、改点数、整图重做 | **§四**（`F_delete_chart` → 重建） |

**勿**仅用本节处理已有图；必须先 `调用 skill 工具，name 为 word-operations，再按其资源根读取 references/chart-operations.md` 并按 §零 分流。
