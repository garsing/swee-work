<!-- migrated from general/excel-pivot-chart/SKILL.md; read via parent skill + path=references/excel-pivot-chart.md -->

# Excel 透视与活图

## 透视 `F_excel_pivot`

list / create / refresh / delete。改源数据后必须 refresh。**禁止**用 `F_write_excel_range` 改透视结果区。

## 活图 `F_excel_chart`

list / create / extract / apply / delete。ChartConfig 格式同 Word 侧约定，**Data 绑单元格，禁止 Rows**。改数用 `F_write_excel_range` 写源区再刷新图。普通贴图走 `F_excel_image`，不要用活图代替。

**Chart/Column/轴字段全表（禁止猜、禁止套 PPT `data-*`）**：

```
调用 skill 工具，name 为 word-operations，再按其资源根读取 references/chart-config-attrs.md
```
