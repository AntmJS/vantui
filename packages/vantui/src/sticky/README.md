# Sticky 粘性布局

### 介绍

Sticky 默认吸附在视口顶部，也可以用作页面底部的操作栏。吸附期间保留原来的占位高度。

### 引入

在 Taro 文件中引入组件

```js
import { Sticky } from '@antmjs/vantui'
```

> Vant Weapp 1.0 版本开始支持此组件，升级方式参见[快速上手](#/quickstart)

## 代码演示

### 基础用法

将内容包裹在`Sticky`组件内即可。

```jsx
function Demo() {
  return (
    <Sticky>
      <Button type="primary" style="margin-left: 15px">
        基础用法
      </Button>
    </Sticky>
  )
}
```

### 吸顶距离

通过`offsetTop`属性可以设置组件在吸顶时与顶部的距离。

```jsx
function Demo() {
  return (
    <Sticky offsetTop={50}>
      <Button type="primary" style="margin-left: 120px">
        吸顶距离
      </Button>
    </Sticky>
  )
}
```

### 吸底距离

把操作栏放在内容末尾，设置 `position="bottom"`。当操作栏的原位置低于吸附线时，它会固定在视口底部。向下滚动到原位置后，操作栏随内容一起滚动。

`offsetBottom` 的单位是 px，默认为 0。下面的按钮吸附时距离视口底部 24px。吸底时忽略 `offsetTop`，默认吸顶时忽略 `offsetBottom`。

```jsx
function Demo() {
  return (
    <Sticky position="bottom" offsetBottom={24}>
      <Button type="primary" style="margin-left: 15px">
        吸底距离
      </Button>
    </Sticky>
  )
}
```

### 指定容器

通过 `container` 指定容器。吸顶时组件止于容器底边，吸底时止于容器顶边。

```jsx
import { createSelectorQuery } from '@tarojs/taro'
function Demo() {
  return (
    <View id="stick-in-view" style="height: 150px;background:#fff;">
      <Sticky container={() => createSelectorQuery().select(`#stick-in-view`)}>
        <Button type="primary" style="margin-left: 250px">
          吸顶距离
        </Button>
      </Sticky>
    </View>
  )
}
```

### StickyProps [[详情]](https://github.com/AntmJS/vantui/tree/main/packages/vantui/types/sticky.d.ts)

| 参数         | 说明                                                                                                                      | 类型                                                                                                                                                                                                                                                                         | 默认值 | 必填    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------- |
| zIndex       | -                                                                                                                         | _&nbsp;&nbsp;number<br/>_                                                                                                                                                                                                                                                    | -      | `false` |
| position     | 吸附位置                                                                                                                  | _&nbsp;&nbsp;"top"&nbsp;&brvbar;&nbsp;"bottom"<br/>_                                                                                                                                                                                                                         | top    | `false` |
| offsetTop    | -                                                                                                                         | _&nbsp;&nbsp;number<br/>_                                                                                                                                                                                                                                                    | -      | `false` |
| offsetBottom | 吸底时与视口底部的距离，单位为 px                                                                                         | _&nbsp;&nbsp;number<br/>_                                                                                                                                                                                                                                                    | 0      | `false` |
| disabled     | -                                                                                                                         | _&nbsp;&nbsp;boolean<br/>_                                                                                                                                                                                                                                                   | -      | `false` |
| container    | -                                                                                                                         | _&nbsp;&nbsp;()&nbsp;=>&nbsp;any<br/>_                                                                                                                                                                                                                                       | -      | `false` |
| scrollTop    | -                                                                                                                         | _&nbsp;&nbsp;number<br/>_                                                                                                                                                                                                                                                    | -      | `false` |
| children     | -                                                                                                                         | _&nbsp;&nbsp;ReactNode<br/>_                                                                                                                                                                                                                                                 | -      | `false` |
| onScroll     | -                                                                                                                         | _&nbsp;&nbsp;(data:&nbsp;{<br/>&nbsp;&nbsp;&nbsp;&nbsp;detail:&nbsp;{<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;scrollTop?:&nbsp;number<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;isFixed?:&nbsp;boolean<br/>&nbsp;&nbsp;&nbsp;&nbsp;}<br/>&nbsp;&nbsp;})&nbsp;=>&nbsp;any<br/>_ | -      | `false` |
| rectWrapper  | 微信端使用时, 所在元素层级太深，需要设置元素层级不是很深的父元素的 className(‘.xx’)或 id(#xx), 支持当前组件获取 rect 信息 | _&nbsp;&nbsp;string<br/>_                                                                                                                                                                                                                                                    | -      | `false` |
