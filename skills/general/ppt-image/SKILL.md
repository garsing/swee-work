---
name: ppt-image
description: >-
  PPT 内容图从哪来：用户给的文件或文件夹，或用户点名的参考 Word / Excel / PPT 抽图。
  先收进 image_prep/ 再贴页。不要上网搜图。知识库预置图暂停。
---

再读一份技能时调用 skill 工具，参数是登记名。本目录 references/ 按本次 skill 加载结果里的资源根读取。

# PPT 图片准备

这一页需要一张页上还没有的内容图时读本文件。只改字、调序、换色、加动画不必读。

图表走 chart 节点。示意图走已有的 SVG 再贴 PNG。这两条不是这里的来源。工具参数见 `word-operations`、`excel-operations`、`ppt-operations`、`browser-operations`、`write-file`，此处不抄。

知识库预置图暂停。不要为配图去查库。

## 两条来源

先定这一张从哪来。来源定了就不再换成另一条。不要上网搜图。

- 用户给了路径或文件夹 → 只拷这些。
- 用户给了 Word、Excel 或另一份 PPT 作参考，要参照它做新 PPT → 只抽这一份。
- 都没给，这一页又要内容图 → 留空，交付时说明。不改去网上找。

页上已经有的 picture，或 `duplicate` 下来、主题对得上的，留着，不改 `data-src`。主题明显不对的删掉，再按上面补。参考图、风格图只给定结构或风格，不当作内容照片。

## 准备夹

目录是当前对话工作区的 `image_prep/`。文件名按画面起，例如 `海上风电-黄昏.jpg`。不用 `image_1`、`download`、`placeholder`。同名会覆盖，后一张换名。

`data-src` 用 `image_prep/` 里的相对路径。画页不直接用抽图、下载或用户原路径返回的那个名字。

每收进一张，就在 `image_prep/images.md` 补一行。文件还没有就用 `F_write_file` 新建。已经有了先 `F_read_file`，把新行接上后再整篇写回。每一行有：

| 列 | 写什么 |
|----|--------|
| 文件名 | 准备夹里的实际文件名 |
| 来源 | 用户给的、参考 Word、参考 Excel、参考 PPT |
| 用途 | 给哪一页、画面上是什么。不写坐标 |
| 署名 | 写「无」 |

怎么放进这个夹：

- 区外绝对路径（用户点名的文件，以及 Word / Excel / PPT 抽图落在 `curr_docs` 的绝对路径）：`F_copy_workspace_file`，`dest` 为 `image_prep/看懂的名字.扩展名`。只复制，不删源。
- 已经在会话目录里的文件（浏览器下载）：`F_copy_workspace_file` 不能两端都写工作区相对路径。用 `这一步做不到` 复制到 `image_prep/` 并改名。
- 对话框上传的图在用户消息的 `本机路径`，不在工作区。用 `F_copy_workspace_file`：一侧是这条绝对路径，一侧是 `image_prep/` 里的相对名。

用户点名的文件夹不能整夹拷。只列这一个夹里的图片，逐张按上面拷。不列盘，不搜「图片」文件夹，不用终端翻桌面或文档目录。

## 用户直接给

区外的一张，逐张 `F_copy_workspace_file`。对话框上传的图用消息里的 `本机路径` 做源，收到 `image_prep/` 并改名。

## 参考 Word

参考稿已经打开在文字渠道上。调用一次 `F_extract_document_images`。不要为了正文再读一遍全文。

凭 display 里的正文和图片位置挑选。这一步看不到画面。只对选中的几张，用绝对路径 `F_read_file`。`lightweight/placeholder_N.png` 不读、不收。看过仍有用的才收进准备夹。

## 参考 PPT

只抽用户点名的那一份，而且它已经打开。正在画的那一份不调用 `F_extract_presentation_images`。有 `channel_id` 就抽那一号。调用一次。不要为了正文再调 `F_get_presentation_content`。

凭每页文字和图片标签挑选。标签带 `slide_id`、`shape_id` 和绝对路径。没有 `src`、写着「警告：抽取失败」的不读、不收。概览里的「这里有一张图」、整页截图、形状宫格截图不收进准备夹，也不写进 `data-src`。选中的再用 `F_read_file` 看画面，有用的才收进准备夹。

## 参考 Excel

参考簿已经打开在表格渠道上。调用一次 `F_excel_image`，`action` 为 `export`。`list` 不写文件，不用它拿图。

返回是图片列表。凭工作表名和锚点格挑选。要看锚点旁边的字，再用 `F_read_excel_range` 读那一块，不为了找图把整本读一遍。选中的再用 `F_read_file`。活图（`F_excel_chart`）和整表截图不收。有用的才收进准备夹，来源写「参考 Excel」。没选中的留在抽图目录。

参考稿必须已经打开。不按路径去抽一份还没打开的文件。用户没把这份稿定为参考时，即使它开着也不抽。

## 禁止

- 编 `data-src`，写外链、`data`、base64。
- 用页截图冒充原图。用参考图或风格图当内容照片。
- 用户没给 Word / Excel / PPT 参考时，翻本机目录，或擅自打开别的稿再抽。
- 贴页仍用准备夹以外的路径。
- 两条都没有合适文件时留空，交付时说明缺哪一张。不要编一个文件名。不要上网搜图。
