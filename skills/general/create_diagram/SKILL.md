---
name: create-diagram
description: >-
  用 SVG 生成报告示意图（流程、战略全景、时间线、行业示意等）。
  先 F_render_svg 落到工作区 PNG，再按当前宿主插入。
  序列数据的美观图这期做不到，可编辑图仍走 word-operations 的图表附录。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# 创建示意图（create-diagram）

用户用自然语言要求「画一个…图 / 示意图 / 流程图 / 战略全景」且**不需要绑定 Excel 数据系列**时，使用本 Skill。

## 何时用 / 不用

| 用本 Skill | 改用其他 |
|------------|----------|
| 流程、步骤、泳道示意（无数值系列） | — |
| 战略全景、攻击面、时间线信息卡 | — |
| 行业结构、关系示意 | — |
| 折线 / 柱状 / 饼图等**序列数据图**（默认美观） | **`这一步做不到`** |
| 用户明确要可编辑 Word Chart | `word-operations` `references/create-chart.md` / `references/chart-operations.md` |
| 随格子数据变的 Excel 活图 | `excel-operations` → `F_excel_chart` |

## 流程

1. 需要定点插入（Word）：先 `F_get_document_content`，取得 `P_` / `T_` / `C_` / `I_`。表格用工作表名 + A1。PPT 先读页 HTML。
2. **在本轮自行写出完整合法 SVG**（可含 `<defs>`、`<style>`、多行 `<text>`、圆角 `rect`、箭头 `marker`）。
3. 调用 **`F_render_svg`**（`svg` 或 `path` 二选一）。记下返回的工作区 PNG 裸名。不要把 SVG 直接塞进插图工具。
4. 按当前宿主插入该 PNG：
   - **Word / WPS 文字**：`F_insert_image(path=文件名, target?=...)`，记下 `data.image_id`；
   - **Excel / WPS 表格**：`F_excel_image` `insert`（`sheet` + `anchor` + `path=文件名`）；
   - **PPT / WPP**：页 HTML `picture` 的 `data-src` 用该裸名。
5. 不要只把 SVG 写在对用户可见回复里却不调工具。

### Word `target` 示例

```json
{"paragraph_codes": "P_xxxx"}
{"paragraph_codes": "P_aaaaa,P_bbbbb"}
{"table": "T_xxxx"}
{"chart": "C_xxxx"}
{"image": "I_xxxxxxxx"}
```

定位成功后图片插在对象**之后**。省略 `target` 则光标处。

## SVG 写作约束

- 根节点 `<svg>`，建议带 `viewBox`（如 `0 0 680 680`，可按内容调整）。
- 中文用多行 `<text>`，控制字号，避免单行过长溢出。
- 可用 `<style>` + class；色板建议低饱和描边 + 浅底。
- **禁止**：`<script>`、事件属性、`http(s)` / `javascript:` 外链、`<foreignObject>`。
- 控制体积与节点数；工具上限约 512KB。
- 字体可用系统无衬线；客户端渲染会回退微软雅黑等。

## 失败重试

若 `F_render_svg` 返回含 `invalid_svg` / `unsafe_svg` / `render_failed`：

1. 根据错误修正 SVG；
2. **最多再调用工具 2 次**（合计 ≤3 次）；
3. 仍失败则向用户说明原因，**勿假装已插入**。

Word `locate_failed`：先核对 codes / 表图 id，必要时再 `F_get_document_content`，不要盲目重画 SVG。

## 回滚

误插可用文档操作 checkpoint / `F_restore_document_checkpoint`（按现网习惯提示用户或自行恢复）。

## 与 Chart 边界

本流程插入的是 **PNG 图片**，**不是** Word Chart（无新的 `C_` 数据图语义），也**不是** Excel 活图。
