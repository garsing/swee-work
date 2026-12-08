# ChartConfig XML 属性全表（Word / Excel 活图）

读法：写/改 `ChartConfig` 前必须读本文件；**禁止猜元素名**。合集**取值**与 PPT 页图相同；根仍是本 XML，**禁止**把 `data-*` 属性塞进 ChartConfig。  
真源：`ChartXmlParser`、`ChartConfigSyntax`、`ChartCreateHelper`、`ChartEngine`。

| 渠道 | 入口 |
|------|------|
| Word 原生 `C_` | `word-operations` → `chart-operations` / `create-chart` |
| Excel 底稿活图 | `excel-operations` → `excel-pivot-chart`（**Data 绑单元格，禁止 `<Rows>`**） |
| PPT 页上图 | **不是**本文件 → `ppt-html` + `chart-attrs.md` |

---

## 0. 与 PPT 合集对照

| 含义 | Word/Excel ChartConfig | PPT 约定 HTML |
|------|------------------------|---------------|
| 类型 | `<Type>column\|bar\|line\|pie2d\|pie3d</Type>`（Excel 活图仍只 `column/line/pie3d`） | `data-chart-type` 同值 |
| 图例 | `<LegendPosition>bottom\|none</LegendPosition>` | `data-legend` 同值 |
| 网格 | `<Gridlines>true\|false</Gridlines>` | `data-gridlines` 同值 |
| 饼标签 | `<ShowValue>` / `<ShowPercentage>` | `data-show-value` / `data-show-percentage` |
| 次轴 | `axisY="y2"` | `th data-axis="y2"` |
| 数据 | `<Rows>` / `<DataFile>` | 内嵌 `<table>`（Word 不收 table） |

旧词已取消，写入失败：`column_clustered`、`primary`/`secondary`、`PrimaryTitle`/`SecondaryTitle`、`DataLabelType`、网格 `none/major/minor/both`。`pie` 写入归一为 `pie2d`。禁止在 ChartConfig 写 `data-*`。

---

## 1. 根结构

```xml
<ChartConfig>
  <Chart>
    <Type>column</Type>
    <DataTable>…</DataTable>
    <AxisX>…</AxisX>
    <AxisY>…</AxisY>
  </Chart>
</ChartConfig>
```

---

## 2. 图级元素（`<Chart>` 子元素）

| 元素 | 类型 | 取值 / 说明 |
|------|------|-------------|
| `Type` | string | Word：`column` / `bar` / `line` / `pie2d` / `pie3d`（`pie`→`pie2d`）。Excel 活图仍只三类型。`column_clustered` 失败（旧写法） |
| `Title` | string | 图标题 |
| `Theme` | string | 主题盘；现认 **`office`** |
| `Width` | int | 宽度（Word 超集；0=未指定） |
| `Height` | int | 高度 |
| `ShowDataLabels` | bool | `true`/`false` |
| `LegendPosition` | string | `top` / `bottom` / `left` / `right` / `none`（关图例） |
| `PlotColor` | string | 绘图区色，常 `#RRGGBB` |
| `TitleFontSize` | int | 标题字号；0=未指定 |
| `TitleFontBold` | bool | 标题加粗 |
| `TitleFontColor` | string | 标题字色 |
| `Gridlines` | string | **只认 `true` / `false`**（主网格）。省略则建图用默认虚线主网格 |
| `GapWidth` | int | 柱间距；`>0` 时对柱图生效 |
| `DataMarkers` | bool | 数据标记 |
| `MarkerSize` | int | 标记大小 |
| `LineWeight` | double | 线粗 |
| `YAxisMin` | double | 主值轴最小；`0` 常表示未指定 |
| `YAxisMax` | double | 主值轴最大 |
| `YAxisMajorUnit` | double | 主刻度单位 |
| `ShowValue` | bool | 饼标签是否显示数值 |
| `ShowPercentage` | bool | 饼标签是否显示百分比 |
| `Explosion` | int | 饼图爆炸 |
| `FillMissingValues` | bool | 缺数填充；**默认 true** |

---

## 3. `DataTable`

### 3.1 `Header` / `Column`

- 至少两列：第 1 列 = **类别（X）**；其后每列 = 一个 **value 系列**。
- 系列名 = **Column 元素文本内容**。

系列列属性：

| 属性 | 默认 | 说明 |
|------|------|------|
| `axisY` | `y` | **只认** `y` / `y2` |
| `color` | （空） | 系列色 |
| `chartType` | （空） | 只认 `column` / `line` / `pie3d` |
| `showDataLabels` | （省略） | `true`/`false` |

```xml
<Header>
  <Column>月份</Column>
  <Column axisY="y" color="#4472C4" chartType="column">销量</Column>
  <Column axisY="y2" color="#ED7D31" chartType="line" showDataLabels="false">增速</Column>
</Header>
```

### 3.2 数据源（二选一；同时存在优先 `DataFile`）

| 方式 | 说明 |
|------|------|
| `<DataFile fileName="xxx.csv" hasHeader="true" delimiter="," encoding="UTF-8"/>` | **只写裸文件名**；Word 常用 |
| `<Rows><Row>…</Row>…</Rows>` | 逗号分隔单元格；**Excel 活图禁止 Rows，必须绑单元格** |

---

## 4. 轴

### `AxisX`

| 字段 | 说明 |
|------|------|
| `Title` | 分类轴标题 |
| `Type` | 默认 `category` |
| `Format` | 轴格式串 |
| `TickLabelCount` | 可选 int |
| `TickLabelSpacing` | 可选 int |
| `BetweenCategories` | 可选 bool；省略时折线默认 false、柱形默认 true |

### `AxisY`

| 字段 | 说明 |
|------|------|
| `Title` | 主值轴标题 |

### `AxisY2`

| 字段 | 说明 |
|------|------|
| `Title` | 次值轴标题 |

尺度用图级 `YAxisMin` / `YAxisMax` / `YAxisMajorUnit`。

---

## 5. 最小可抄骨架（Word + CSV）

```xml
<ChartConfig>
  <Chart>
    <Type>column</Type>
    <Title>示例</Title>
    <Theme>office</Theme>
    <LegendPosition>bottom</LegendPosition>
    <ShowDataLabels>false</ShowDataLabels>
    <Gridlines>true</Gridlines>
    <DataTable>
      <Header>
        <Column>类别</Column>
        <Column>数值</Column>
      </Header>
      <DataFile fileName="chart-data.csv" hasHeader="true" delimiter="," encoding="UTF-8"/>
    </DataTable>
    <AxisX><Title></Title></AxisX>
    <AxisY><Title></Title></AxisY>
    <AxisY2><Title></Title></AxisY2>
  </Chart>
</ChartConfig>
```

---

## 6. 黑名单

| 禁止 | 原因 |
|------|------|
| XML 里写 `data-*` 属性 | 那是 PPT 页 HTML 属性名，不是 ChartConfig |
| `column_clustered` / `primary` / `secondary` / `PrimaryTitle` / `SecondaryTitle` / `DataLabelType` / 网格四旧词 | 旧语法已取消 |
| Excel 活图写 `bar` / `pie2d` | Excel 本期不扩 |
| Excel 活图写 `<Rows>` | 必须绑单元格区域 |
