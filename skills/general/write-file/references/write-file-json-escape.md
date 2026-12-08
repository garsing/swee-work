<!-- migrated from general/write-file-json-escape/SKILL.md; read via parent skill + path=references/write-file-json-escape.md -->

# JSON arguments 转义

调用工具时，`function.arguments` 必须是合法 JSON。凡字符串参数（如 insert、new、content、new_content）必须遵守：

1. 字符串内的英文双引号 `"` 必须转义为 `\"`
2. 反斜杠 `\` 必须转义为 `\\`
3. 换行必须使用 `\n`，禁止在 JSON 字符串值内写真实换行
4. 示例：典型的\"V型反转\"走势（正确）；典型的"V型反转"走势（错误）
5. arguments 必须完整闭合；流式输出不得截断

违反将导致 Backend 拒绝执行该次 tool_call。正文很长时拆成多次较短调用，或先写入文件再引用路径。
