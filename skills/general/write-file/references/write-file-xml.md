<!-- migrated from general/write-file-xml/SKILL.md; read via parent skill + path=references/write-file-xml.md -->

# 写文件（XML）

`.xml` 只校验**语法**可解析（标签闭合）。写入成功 ≠ 网格合法。

XML 必须：标签闭合；属性值用引号；`<` `>` `&` `'` `"` 按 XML 转义。JSON arguments 转义见 `write-file-json-escape`。

**TableConfig（建表）**：层级、`ColWidths`/`<float>`、`<Data>` 必须在 `<Table>` 内、可抄骨架，全部只在 `word-operations` → `references/table-operations.md`。本文件不重复，读到建表直接去那份，不要在这里找骨架。

**ChartConfig**：写完再 `F_create_chart_from_xml`。`DataFile` 用裸 CSV 名；字段全表见 `word-operations` → `references/chart-config-attrs.md`。
