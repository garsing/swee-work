---
name: browser-operations
description: >-
  易写浏览器打开、快照、点选与下载。对上此类任务先读本文件。 改的是本机已经打开的 Word、WPS、Excel、PowerPoint 窗口，用 F_*。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# 浏览器

打开/跳转：`F_browser_navigate`。感知：`F_browser_snapshot` 无障碍树 + 可抄 `ref`。交互只抄 ref，禁止「第 N 个按钮」。点、悬停、输入、滚动、按键、选择：`F_browser_interact`。下载：`F_browser_download`。看画面：`F_capture_document_page_image`，回包自己看。看一张图直接看，看中再下载。`这一步做不到` 只用于批量从多张图取结果（例如批量抽文字），不要用它重述这一张截图或刚下的图。不带 `ref` 只截当前可视区。带 `ref` 的局部截图会给这一块里的箭头、方框和文字分开编号。要再往上就传 `up`（`1` 是上一行，`2` 是再上一行，一次一张）。对话框里滚出画面的单选，对那一行的 `ref` 做这一次截图。回包 note 里的编码和点击是同一份 ref，按 note 点，不要按画面上的小字改号。再 snapshot 之后这些号仍然能点。先看快照树：这一行自己就能点或输入，直接用树上的 `ref`。行末标了「无法展开」的，下面没有再符合筛选、能印出来的子节点，不要再 snapshot。没标的可以展开看子树。要操作的东西在画面上有、树上没有单独一行，就是被无障碍树缩掉了，对这一行 `ref` 做一次局部截图，看周围节点的编号，再按 note 操作。再 snapshot 只用于树上还单独留着、下面没有内容的 iframe 行，`repeat` 行的序号范围，以及 `repeat` 里标了未展开的那一行。嵌套 iframe 已经展进同一棵树，总节点数不超过上限，不要逐层再 snapshot。不要先不带 `ref` 截整页。不要对整页、页面根或一大片区域做这种截图。

成功 `interact` / `download` 若返回里已有 `snapshot`：抄本次新 `eN` 继续，**不要立刻再调** `F_browser_snapshot`。展开过 iframe 之后，不带 `ref` 的快照停在这一层；要看外层按钮，传 `clear: true`。

当前树上已经有的多个框，一次 `F_browser_interact` 传 `actions`，按顺序写。`ref` 全部抄**调用前**那棵树，不要每填一框等新树。某一项失败会跳过，后面继续。顶层看 `batch_outcome`：全部成功、部分成功、全部失败。部分成功里点名的项已经做成，不要重发。跳转、新标签、脚本确认框、展开 iframe 之后，数组里后面的项不会做，要用新树上的号再调一次。禁止把 `F_browser_download` 写进 `actions`。

iframe：嵌套的几层会在同一次快照里展开，只要总节点数没到上限。内容已经在树里，不要再对 iframe 行 snapshot。树上还单独留着、下面没有内容的 iframe 行，才 snapshot 或 click 进去。要回到外层传 `clear: true`。`clear: true` 再带 iframe 行的 ref：先忘掉当前层，再展开这一行。不要 hover 结构行。不要代填密码、代点登录支付、代删。普通「提交」可以点。

整页 HTML 弹出（浮层且占主界面、背后有灰罩）：空拍只出这一层（含关闭），树上没有被盖住的底层。Cookie 条、无遮罩侧栏仍两层都在。截图里灰底可以还在，点只用树上的 ref。

原生 `Date` / `Time`：弹出的月历格子和「今天」往往没有可解析节点。不要 click 格子。对 Date 那一行 `{"action":"type","ref":"eN","text":"2026-10-15"}`。今天/昨天/明天也可直接写这三个字。年/月/日框 type 数字即可。自定义日期浮层才先 click 打开再点选项。

输入联想（搜索建议、下拉补全）挡住下一步时，再 `{"action":"press","key":"Escape"}` 收起。`Esc` 同样可以。带 `ref` 会先聚焦该框再按。`type` 和 `Enter` 不会自动按 Esc。弹窗、修改框里不要为了收联想按 Esc，Esc 会把弹窗关掉。

悬停才出现的入口：对**可见的卡片 / 封面** `{"action":"hover","ref":"eN"}`，用**本次返回树**再 `click` 露出的「查看详情」。不要 hover 树上标了隐藏且没有盒的那一行。评教短入口仍可直接 `click`。被挡住：先点蒙层，再点 / 再 hover 原目标。

行内标了 `(隐藏)` 的「删除」「编辑」：直接 `click` 那个 ref。名字里带题目短文字的，点对应那一行。不要点 `settingcheck` 勾选框。浏览器会先悬停题目行；按钮仍没有盒子时，也会直接触发这个结点的点击。不必先调用 hover。

商品卡进详情：点卡里的 **封面图**（`image` / `img`），不要点套娃 `div`，不要点「联系客服」。空盒没有 ref。图上叠无名热区不算挡住，不要当 Cookie、不要找关闭。Cookie 挡按钮仍先点蒙层。

看见 `repeat`：这是结构相同的一截，已折叠。当前起止写在这一行，只展开起点那一项，其余标了未展开，只留一行，内部没有显示全。要一次展开多项，对 `repeat` 这一行再 `F_browser_snapshot`，并带 `range_start`、`range_end`（从 1 计，含终点，一次最多 10 项，这一段会一起展开）。窗口比 10 项更长时，后面的仍是未展开，用下一截范围再拍。不要对 `repeat` 做 click。段外的「加入作业」等链接仍在 `repeat` 外面，直接点它的 ref。

快照里只有对话框时，按文案点「确定」或「取消」。`prompt` 先对输入框 `type`，再点「确定」。不要去点挂起前的页面 ref，也不要当成页面已经完成撤回或提交。

<!-- easywrite:injected-tools:start -->
### F_browser_download
按 ref 或 URL 下载文件到工作区。禁止只凭本句调用。本任务里还没读过 skill browser-operations 就先读一次。

### F_browser_interact
按 ref 点击、输入、滚动、按键或选择。禁止只凭本句调用。本任务里还没读过 skill browser-operations 就先读一次。

### F_browser_navigate
打开或跳转易写浏览器页面。禁止只凭本句调用。本任务里还没读过 skill browser-operations 就先读一次。

### F_browser_snapshot
读取当前页无障碍树并得到可抄写的 ref。禁止只凭本句调用。本任务里还没读过 skill browser-operations 就先读一次。
点选前先 snapshot 抄 ref。行末标了无法展开的，下面没有再能印出来的子节点，不要再 snapshot。没标的可以展开看子树。嵌套 iframe 已经展进同一棵树，总节点数不超过上限。再 snapshot 只用于树上还单独留着、下面没有内容的 iframe 行，或 repeat 行的序号范围。展开过 iframe 后，不带 ref 的快照仍是这一层；要看外层传 clear: true。成功 interact 若已带回 snapshot，抄本次 eN 继续。

### F_capture_document_page_image
截取已打开表格、PPT、浏览器或知识库 PDF/表格/PPT 的页图或区域图。Word/WPS 页截图暂时不支持。PPT 摸布局一次最多 9 张独立图，编号在文字里；精看用单张。网页不带 ref 仍是当前可视区；带 ref 裁这一块并给其中的节点编号，要再往上传 up（从 1 起）。形状裁切请用 F_capture_ppt_shape。多个形状一次最多 9 张独立图。不要 F_read_ppt_html 整页骨架。禁止只凭本句调用。本任务里还没读过当前任务对应的技能就先读一次。
同一行的箭头、方框和文字分开编号。回包 note 里的编码和点击是同一份 ref，按 note 点，不要按画面上的小字改号。再 snapshot 之后这些号仍然能点。先看快照树：这一行自己就能点或输入，直接用树上的 ref。行末标了「无法展开」的，下面没有再符合筛选、能印出来的子节点，不要再 snapshot。没标的可以展开看子树。要操作的东西在画面上有、树上没有单独一行，就是被无障碍树缩掉了，对这一行 ref 做一次局部截图，看周围节点的编号，再按 note 操作。再 snapshot 只用于树上还单独留着、下面没有内容的 iframe 行，以及 repeat 行的序号范围。嵌套 iframe 已经展进同一棵树，总节点数不超过上限，不要逐层再 snapshot。不要先不带 ref 截整页。不要对整页、页面根或一大片区域做这种截图。
<!-- easywrite:injected-tools:end -->
