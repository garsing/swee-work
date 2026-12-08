---
name: ppt-design
description: >-
  PPT / WPP 插页与改好看：先按用户这句话命中一个场景，再决定读不读规范和风格。先 duplicate 再改字，禁止从零铺卡片/短线/空蓝条。写完后不做视觉校验。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# PPT 设计纪律

插页或改好看时先读本文件，命中一个场景后再读那一份。工具参数与约定 HTML 方言见 `ppt-operations` / `ppt-html`，此处不重复。
改 chart 皮（图例/网格/轴字色/饼百分比等）：先读纯技能 `ppt-html` 主文「改 chart 皮」；**全部**属性必须再读 `path=references/chart-attrs.md`，禁止猜属性名。
改形状/段落皮：`path=references/shape-attrs.md`。

## 必须遵守（原文）

1. 插页：先概览 + 必要时一次最多 9 张摸布局（`page_from`+`page_to`），选最像的一页 `duplicate`，再 `content_only` 拿 ShapeId、瘦稿 apply **只改文案**。摸布局只发生在这一页还没写之前。不要一上来 query。
2. 禁止空白页从零铺圆角矩形当默认。
3. 禁止标题下短装饰线、卡片顶空蓝条当装饰（Anthropic skill 同类禁区，移植纪律、不拷其 SKILL.md）。
4. 颜色先抄邻页/色板，禁止自选高饱和青。
5. 有占位符就写进占位符。
6. 一页写完，或整份写完，都禁止视觉校验。不要为了检查去截图，不要看约定 HTML 好不好看，不要判断叠字、出界、留白、对比、占位符残留。不要因此再改一版，也不要逐页重看。缺图只在回复里说明。
7. 不确定该放哪张真图：不要空槽、不要编 `data-src`，不要上网搜图。内容图只来自用户给的文件或文件夹，或用户点名的参考稿抽图，做法读 `ppt-image`。`duplicate` 后原页已有的 picture **原样留下当占位**（不改 `data-src`）。主题明显不对的图（如图表当文件证据）删掉。这两处都没有合适的，再留空并在交付时说明。

## 分流

一次只读命中的那一份场景。不要把十二条都读进来。

1. 先命中下表一行。命中两行时，只改字走 `edit-page`；点名的一页要重排走 `revise-page`；拿另一份 PPT 当风格走 `restyle-deck`，不走 `recolor`。
2. `edit-page`、`reorder`、`overlay`：只读那一份，做完停止。不读 `references/basics.md`，不读 `styles/`。
3. 其余场景：先按该文件做它自己的动作。要找图时才读 `ppt-image`。然后读 `references/basics.md`。
4. 接着读风格：用户点名商务咨询、红金政务、学术答辩、投研分析、个人介绍之一，读对应文件。没点名读 `styles/general.md`。不从正文推断。
5. `image-style`、`image-rebuild`、`restyle-deck` 不读 `styles/`。用户又说了六套之一，也不补读。
6. 教学课件不读 `academic.md`，改读 `styles/general.md`。
7. 读完才写约定 HTML，然后 `F_apply_ppt_html`。写完即停，按第 6 条不做视觉校验。

| 用户在说什么 | 读 |
|--------------|-----|
| 就改这一页的字 | `references/edit-page.md` |
| 删页、调序、重复某一页 | `references/reorder.md` |
| 加备注、动画、换页，形状别动 | `references/overlay.md` |
| 版式不动，只换全稿的色或字体 | `references/recolor.md` |
| 这份就是模板，换字、换数 | `references/fill-slots.md` |
| 从题目或文档起，还没有可照抄的页 | `references/from-source.md` |
| 措辞和顺序留着，只换好看，没有风格图或风格稿 | `references/beautify.md` |
| 点名的那一页不对 | `references/revise-page.md` |
| 图只提供几列、上下，色和字跟本稿 | `references/image-layout.md` |
| 把这张图的色和疏密用到本稿 | `references/image-style.md` |
| 按这张样稿做成可编辑页 | `references/image-rebuild.md` |
| A 是内容，B 是另一份 PPT，做出 C | `references/restyle-deck.md` |
