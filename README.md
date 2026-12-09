# 打开的 Word、PPT、Excel 和 WPS，让智能体直接改：swee-work

DeepSeek Harness 会写代码、会改文件。一碰到你已经打开的 Office 或 WPS，它通常绕开眼前这份稿，去改磁盘上的另一份。

swee-work 是 DeepSeek Harness 的 Windows 插件。它接在本机已经安装的 Word、PowerPoint、Excel 和 WPS 上，改动出现在你正在看的窗口里。插件会自己拉起配套程序，不用再开一个桌面软件。

仓库：<https://github.com/garsing/swee-work>

QQ：289223397

---

## 一、产品特色

### 1. 可以直接操作 Office 和 WPS

DeepSeek Harness 和 WorkBuddy 自带的文档能力，不能操作你已经打开的 Office 或 WPS。你把 Word 开在面前，让它改第三段、换一张表、调整一页 PPT，它们一般走另一条路：复制一份静态文件，用代码改这个副本，再把结果放到侧栏的自由编辑器里。

所以你经常看见的是侧栏里多了一份稿，正在用的那个窗口并没有变。文件被复制出来之后，格式、修订、打开状态就和你手头的操作分开了。改完还要再保存、再打开、再对一遍。

swee-work 走原生接口。文档如果已经在 Word、WPS、Excel 或 PowerPoint 里打开，智能体就在这个窗口里改。支持 Word、PPT、Excel，也支持 WPS 的文字、表格和演示。

这样就能接住两类真实用法。

企业这边，信创环境往往要求办公软件使用通过认证的 WPS，不能为了接一个智能体再换一套编辑器。swee-work 可以接在现有 WPS 上，当作二次开发的一层：人继续用熟悉的 WPS，智能体改已经打开的文档。

个人用户也一样。写方案、做表、改 PPT，习惯都在 Office 或 WPS 里。插件不要求换软件，窗口、页码、工作表和幻灯片还是原来的那一套，操作习惯不用改。

![在已打开的 Word 里直接改](assets/word.gif)

![在已打开的 PPT 里直接改](assets/ppt.gif)

### 2. 速度更快

Harness 和 WorkBuddy 自带的文档工具，操作的是底层静态文件。文件要先复制出来，智能体再临时写代码去改。docx 是压缩包，表格和幻灯片的结构也不稳定，临时脚本里会碰到文件锁、命名空间、格式丢失、改到副本上。这些情况事先写不进提示词，成功率和速度都会掉下来。

Computer Use 是另一条慢路。智能体看屏幕、找按钮、一次次点击。步骤多，点错一次就要重来。

swee-work 用 ACI 的方法，把办公场景收成一套固定工具。改段落、写单元格、换幻灯片，都是现成动作，不用每一轮重新写一段脚本。同一类改稿，速度比自带工具快 4 倍以上，和 Computer Use 比也在 4 倍左右。

![同一类办公改稿的相对速度](assets/swee-work-speed.png)

柱高是相对速度，自带文档工具记为 1。swee-work 约为另外两条路的 4 倍。

#### ACI 为什么重要

ACI（Agent-Computer Interface）是给智能体用的操作界面。人用的是菜单和鼠标，智能体更适合少量、明确、带反馈的动作。接口设计会直接改变它能不能做完、做多快。

两篇论文把这件事说清楚了。

[SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793)（Yang 等人，NeurIPS 2024）提出 ACI 这个概念。同样的模型，换成专门设计的接口之后，搜索、改文件、跑测试都会更稳。论文里的设计原则很适合搬到办公：动作要少而明确，反馈要短，出错要有护栏。让模型临时写 Python 去拆一份 docx，每一步都可能走偏。把「改这一段」「写这一张表」「换这一页」收成固定工具，模型就不用每次重新发明操作方式。

[OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments](https://arxiv.org/abs/2404.07972)（Xie 等人，NeurIPS 2024）测的是另一头：让模型在真实电脑上看屏幕、点按钮。人能完成大约 72% 的任务，当时最好的模型大约 12%，主要卡在界面定位和操作知识。屏幕这条路步骤多，点错就慢。办公场景更适合专门的工具界面。

---

## 二、如何使用

只支持 Windows。本机需要已经安装 Word 或 WPS。下面默认你用的是 DeepSeek Harness 桌面版。

### 1. 安装

#### （1）提示词的方式安装

新开一个 DeepSeek Harness 会话，把下面整段发出去。它会替你执行安装，不会改你已经装好的其他插件。

```text
请帮我安装 DeepSeek Harness 插件 swee-work。

1. 我用的是桌面版，profile 用 desktop。
2. 执行：dsh plugin --profile desktop add github:garsing/swee-work
3. 如果当前终端找不到 dsh，改用 DeepSeek Harness 安装目录里的 dsh.cmd，参数保持不变。
4. 装完告诉我需要完全退出并重新打开 DeepSeek Harness，然后新开一个会话。
5. 不要修改我的其他插件或配置。
```

#### （2）命令行的方式安装

在终端执行：

```sh
dsh plugin --profile desktop add github:garsing/swee-work
```

如果提示找不到 `dsh`，用 DeepSeek Harness 安装目录里的 `dsh.cmd`，后面的参数不变：

```sh
dsh.cmd plugin --profile desktop add github:garsing/swee-work
```

#### （3）验证

1. 完全退出 DeepSeek Harness，包括托盘里的进程，再重新打开。
2. 新开一个会话。已经开着的会话看不到刚装上的插件。
3. 在新会话里发送：

```text
请调用 F_list_open_channels，告诉我现在有哪些已打开的文档。
```

智能体能调用 `F_list_open_channels`，就说明 swee-work 已经装上。设置里的插件列表也能看到 `swee-work`。

### 2. 切换模式

Harness 自己还有一套读文件、写文件和终端。swee-work 又有一套直接改 Office 和 WPS 的工具。两套同时开着，智能体改着改着会去解压 docx、写一段临时代码，或者把结果放到侧栏，而不去动你打开的窗口。

做办公稿之前，先切到 swee 模式。这段任务结束后，如果要回到写代码、改普通文件，再切回标准模式。同一轮只用一套。

切到 swee 模式，整段发送：

```text
从现在起进入 swee 模式。
操作已经打开或需要打开的 Word、WPS 文字、Excel、WPS 表格、PowerPoint、WPS 演示时，只用 swee-work 的 F_ 工具和它的技能。
不要解压 docx、xlsx、pptx，不要用 Python、终端或自带的读文件、写文件去改这些办公文档。
改动要出现在已经打开的 Office 或 WPS 窗口里。
工作区里的脚本、CSV、HTML、图片仍可以用终端和读写文件。
```

切回标准模式，整段发送：

```text
退出 swee 模式，回到标准模式。
之后按 DeepSeek Harness 的默认方式处理文件，可以继续使用自带的读文件、写文件和终端。
不要再调用 swee-work 的 F_ 工具去改 Office 或 WPS。
```

### 3. 使用的方法

使用的方法及其简单，你可以像往常那样打开Office或者WPS，当然也可以让智能体帮你打开，然后直接说出你的需求，例如填入文字、画图表、画表格、写PPT等等
