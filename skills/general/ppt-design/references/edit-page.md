# 只改这一页的字

命中：就改这一页的字。找图：不找。读完停止。不读 `basics.md`，不读 `styles/`。

## 判断

- 改本页：截图看布局 → `content_only` 拿 ShapeId → 要表/改皮再 `shape_id` → 瘦稿 apply（不要 `allow_create`）。**不要**一上来 `query`，也**不要**先只传 `slide_id` 读完整骨架。`query` 只留给骨架对不上时。**不要**改走 `full=true` / 全量+Python。
- 复制邻页：`F_manage_ppt_slide` `duplicate` → 再只改文案。
- duplicate 之后新页 ShapeId 只换前缀（sid 换成新页 SlideID），结构和原文案同构。同构组可按旧页 ShapeId 换前缀后直接改字；对不上就对新页 `content_only` 再瘦稿 apply，不要一上来 query。不要重建文字层，不要 `full=true`。
- 只有空白页才 `allow_create=true` 搭骨架。
- 多余槽用 `F_manage_ppt_shape` 删；不要指望 apply 省略节点会删。封面单字槽数对不上：先删多的叶子再改剩下的，不要对组 apply，不要因字数不同就停。
- 本页/邻页再来一块已有组：先 `F_manage_ppt_shape` `group`（散形状）再 `duplicate_group`，只给新组 `left/top`。不要主推 `ppt-lib` / `data-extends`。禁止 `pub-` 直接 extends。
