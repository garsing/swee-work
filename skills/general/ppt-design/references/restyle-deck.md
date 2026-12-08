# 内容稿贴到风格稿

命中：A 是内容，B 是另一份 PPT，做出 C。找图：图跟风格稿已有的槽，不另找，不读 `ppt-image`。

读完本文件后读 `basics.md`。不读 `styles/`。用户同时说「做成咨询风」也不补读。

A=内容、B=风格。不要按 A/B 页码 1:1 硬填，也不要用终端整份拷 B 当主路径。
用户说「先做前 N 页 / 先试前两页」：**只限制 A（内容）做几页**。B 仍用一次最多 9 张扫结构，按构图找最像的 `slide_id` 再 duplicate。禁止把这句话理解成「B 也只用前 N 页」或「A 第 2 页对 B 第 2 页」。封面碰巧都是第 1 页可以；内页常见对不上（例：易写「市场规模」对应电变「现状规模」，往往是 B 第 3 页，不是 B 第 2 页「项目概况」）。

1. `F_open_document` 建空白稿 **C**。
2. 概览 A、以及**本批要做的 A 那几页**；B **整份**（至少前 9 页，不够再下一段）一次最多 9 张扫结构，再列对照：A 的块 → B 上结构最像的 `slide_id`（可重复、可跳过 B 的页）。不要只截 B 的前 N 页就动手。
3. 一次 `F_manage_ppt_slide` `duplicate`：`source_channel_id`=B，`channel_id`=C，`slide_ids`=对照序列（**两边都写出**）。省略 `to_index` 接到 C 尾部。
4. C 自带空白首页：另外 `delete` + `confirm`（可用 `slide_ids`）。`duplicate` 不会自动删。
5. 在 C 上按**新** `slide_id` 一页一次 **只改字**。跨稿后必须再对 C `content_only`（或按新前缀换 ShapeId），勿抄 B 的 ShapeId。不要一上来 query。多出来的槽整组删。一字一槽、槽比新文案多：先 `F_manage_ppt_shape` 删多余单字叶子，再 apply 剩下的（4 金字→2 字先删 2 个）。**只对叶子 ShapeId 改字，禁止对 group apply。** 装饰线很多时仍先 `content_only` 对槽，对不上再 `query` 按 B 的原文搜；**不要** `full=true`。槽数不同不要停下来问，按上面删槽再改。
6. **图跟风格页已有 chart 槽换数**，不要 `allow_create` 新造一张漂在标题区。瘦稿只写 ShapeId + `<table>`，不要抄全量 `data-*`、不要写 `style`。结构听新表/稿；外观从旧图白名单贴。未写类型时建图跟旧图（`pie3d` 仍立体）。要改类型才写 `data-chart-type`（整图铺底；混合图列上 `data-series-type`，挂轴 `data-axis=y|y2`）。要第二块图请 `F_manage_ppt_shape` `duplicate_group`。写完即停，不要截图检查图是否还在框里、柱图有没有横线、饼图能否分区。

A/B 的 `channel_id` 抄本条用户消息底部列表；建 C 用一次 `F_open_document(create_blank)`。不要为了「刷新短号」再打开 A/B。
