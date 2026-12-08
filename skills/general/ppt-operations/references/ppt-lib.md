<!-- migrated from general/ppt-lib/SKILL.md; read via parent skill + path=references/ppt-lib.md -->

# PPT 组件库

复用**已打开稿上已有的一组**请走 `F_manage_ppt_shape` `duplicate_group`，不要先 extract 再 extends。
只走 F_manage_ppt_lib。禁止 F_read_file / F_write_file 读写 ppt_lib，禁止拼 workspace_root。

动作：search / preview / pull / extract / delete。

- 搜：公共和私有都能查。query 匹配 name / description / id / category。可 source=public|user|all，可按五类过滤。结果是字目录，默认无图。一页最多 80；has_more=true 则同一条件再搜，offset 加上次 limit。
- 看：ids 1～9（可混公/私）。一次回最多 9 张独立图，编号写在图前面。没有缩略图仍占该序号，是一张灰图。超过 9 必须再调一次，禁止一次塞 10 个。点「3 号」用返回的 cells 对照。
- 拉：公库 pub- 才能拉。落到私有 usr- 同短名。已有同 id 须 overwrite=true，否则失败。
- 抽：当前页 slide_id + ShapeId + name + description + category + 短名。抽完即已下载。不删原形状。
- 抽组：`component.html` 是同一文件里的 group 根+子树（有层级）。抽散形状：单叶子。
- group 组件 extends 后页上落成一个 COM 组，不是散形状。旧扁平测试件（无 group 根）仍可落成顶层兄弟。
- 删：只删私有 usr-。不要 confirm。pub- 或找不到则整次失败、一笔不删。页上已落地的块不跟着消失。
- 分类只认 title / subtitle / card / deco / other。

实例连接：必须先在私有。apply 写 data-extends="usr-…"，禁止 pub-。细则见纯技能 ppt-html。
