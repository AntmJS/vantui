# DatetimePicker 时间选择

### 介绍

用于选择时间，支持日期、时分等时间维度，通常与 [弹出层](#/popup) 组件配合使用。

### 引入

在 Taro 文件中引入组件

```js
import { DatetimePicker } from '@antmjs/vantui'
```

## 代码演示

### 选择完整时间

`value` 支持时间戳、Date 对象和日期时间字符串。

::: $demo1 :::

### 确认时如何取值

`mode="content"` 时，在 `onInput` 中读取 `event.detail.value`。平铺模式（默认）下，`onInput` 会在值变化时触发，点击确认后请在 `onConfirm` 中读取 `event.detail.value`。

默认格式取决于 `type`：

| `type`       | 确认值示例         |
| ------------ | ------------------ |
| `datetime`   | `2026-03-05 09:07` |
| `date`       | `2026-03-05`       |
| `year-month` | `2026-03`          |
| `time`       | `09:07`            |

`datetime` 和 `time` 只能选到分钟。即使初始时间包含秒，确认时也没有秒这一列。若接口要求固定补上 `:00`，可用 `formatValue` 自定义返回值。例如，时间模式下选中 `09:07`，补零后得到 `09:07:00`，无法据此还原初始时间的秒数。

### 默认选中今天

如果希望首次打开时就选中今天，可以在组件挂载时保存当前时间并传给 `value`。这样父组件重新渲染时，初始值不会跟着变化。

```tsx
import { useState } from 'react'
import { DatetimePicker } from '@antmjs/vantui'

export default function Demo() {
  const [today] = useState(() => Date.now())

  return <DatetimePicker mode="content" type="date" value={today} />
}
```

`minDate` 和 `maxDate` 限制可选范围。若今天超出范围，将选中最近的边界。只想默认选中今天、仍允许选择过去的日期时，无需把 `minDate` 设为今天。

上述示例会直接显示日期。如果需要在用户确认前显示“请选择”，请留空 `value`。此时面板从可选范围的起点开始。

### 不同类型

`value` 为 时间戳，`mode=content`的时候可以传入字符串如`2012年12月12日`，此时不支持传入 `formatter` 函数对选项文字进行处理。

::: $demo2 :::

### 选项过滤器

通过传入 `filter` 函数，可以对选项数组进行过滤，实现自定义时间间隔。

::: $demo3 :::

### DatetimePickerProps [[详情]](https://github.com/AntmJS/vantui/tree/main/packages/vantui/types/datetime-picker.d.ts)

| 参数        | 说明                                                                                        | 类型                                                                                                                                                                                                                                                                                                                                         | 默认值   | 必填    |
| ----------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- |
| value       | 选项的值，注意：DatetimePicker 为非受控组件，动态改变请使用组件实例方法`updateCurrentValue` | _&nbsp;&nbsp;attr:<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;Date<br/>_                                                                                                                                                                    | null     | `false` |
| filter      | 对选项数组进行过滤，实现自定义时间间隔                                                      | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;type:&nbsp;string,<br/>&nbsp;&nbsp;&nbsp;&nbsp;values:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;)[]<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;(number&nbsp;&brvbar;&nbsp;string)[]<br/>_ | -        | `false` |
| type        | 时间类型，不建议动态修改                                                                    | _&nbsp;&nbsp;attr:<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;"datetime"<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;"date"<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;"year-month"<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;"time"<br/>_                                                                                                       | datetime | `false` |
| showToolbar | 是否显示顶部栏                                                                              | _&nbsp;&nbsp;boolean<br/>_                                                                                                                                                                                                                                                                                                                   | true     | `false` |
| formatter   | 选项格式化函数                                                                              | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;type:&nbsp;string,<br/>&nbsp;&nbsp;&nbsp;&nbsp;value:&nbsp;string&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                 | -        | `false` |
| minDate     | 可选的最小时间，精确到分钟                                                                  | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 十年前   | `false` |
| maxDate     | 可选的最大时间，精确到分钟                                                                  | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 十年后   | `false` |
| minHour     | 可选的最小小时，针对 type=time                                                              | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 0        | `false` |
| maxHour     | 可选的最大小时，针对 type=time                                                              | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 23       | `false` |
| minMinute   | 可选的最小分钟，针对 type=time                                                              | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 0        | `false` |
| maxMinute   | 可选的最大分钟，针对 type=time                                                              | _&nbsp;&nbsp;number&nbsp;&brvbar;&nbsp;string<br/>_                                                                                                                                                                                                                                                                                          | 59       | `false` |
| onInput     | `mode!==content`当值变化时触发的事件,`mode===content`时确认按钮触发                         | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;e:&nbsp;DatetimePickerEventsByValue<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_                                                                                                                                                                                                                     | -        | `false` |
| onChange    | 当值变化时触发的事件                                                                        | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;e:&nbsp;DatetimePickerEventsByInstance<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_                                                                                                                                                                                                                  | -        | `false` |
| onConfirm   | 点击完成按钮时触发的事件                                                                    | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;e:&nbsp;DatetimePickerEventsByValue<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_                                                                                                                                                                                                                     | -        | `false` |
| onCancel    | 点击取消按钮时触发的事件                                                                    | _&nbsp;&nbsp;()&nbsp;=>&nbsp;void<br/>_                                                                                                                                                                                                                                                                                                      | -        | `false` |
| onTrigger   | 弹窗修改外面的值                                                                            | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;e:&nbsp;DatetimePickerEventsByValue<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_                                                                                                                                                                                                                     | -        | `false` |
| formatValue | 格式化确认按钮返回的数组数据                                                                | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;e:&nbsp;string[]<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;string&nbsp;&brvbar;&nbsp;number<br/>_                                                                                                                                                                                                            | -        | `false` |

### onInput、onConfirm 的回掉参数 [[详情]](https://github.com/AntmJS/vantui/tree/main/packages/vantui/types/datetime-picker.d.ts)

继承了@taro/components 的 ITouchEvent
| 参数 | 说明 | 类型 |
| --- | --- | --- |
| detail | 选项的值 | _&nbsp;&nbsp;{<br/>&nbsp;&nbsp;&nbsp;&nbsp;value?:<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;}<br/>_ |

### onChange 的回掉参数 [[详情]](https://github.com/AntmJS/vantui/tree/main/packages/vantui/types/datetime-picker.d.ts)

| 方法   | 说明                                                                                               | 类型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| detail | 包含每项的值 columns、当前时间 innerValue、手动设置列数据 setColumns、更新某列值 updateColumnValue | _&nbsp;&nbsp;{<br/>&nbsp;&nbsp;&nbsp;&nbsp;datetimePicker:&nbsp;{<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;columns:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)[]<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;setColumns:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;columns:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)[]<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;innerValue:&nbsp;Date<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;updateColumnValue:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;value:&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)&nbsp;=>&nbsp;Promise<string><br/>&nbsp;&nbsp;&nbsp;&nbsp;}<br/>&nbsp;&nbsp;}<br/>_ |

### 组件实例 [[详情]](https://github.com/AntmJS/vantui/tree/main/packages/vantui/types/datetime-picker.d.ts)

| 方法               | 说明 | 类型                                                                                                                                                                                                                                                                                    |
| ------------------ | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| columns            | -    | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;)[]<br/>_                                                                                                                                              |
| setColumns         | -    | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;columns:&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;)[]<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_                          |
| innerValue         | -    | _&nbsp;&nbsp;Date<br/>_                                                                                                                                                                                                                                                                 |
| updateColumnValue  | -    | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;value:&nbsp;string<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;Promise<string><br/>_                                                                                                                                                                      |
| pickerInstance     | -    | _&nbsp;&nbsp;IPickerInstance<br/>_                                                                                                                                                                                                                                                      |
| updateCurrentValue | -    | _&nbsp;&nbsp;(<br/>&nbsp;&nbsp;&nbsp;&nbsp;currentValue:<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;string<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&brvbar;&nbsp;Date<br/>&nbsp;&nbsp;)&nbsp;=>&nbsp;void<br/>_ |
