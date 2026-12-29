import { style } from '../wxs/style'

type Rect = { top: number; height: number }

function layout(root: Rect, edge: number, bottom: boolean, container?: Rect) {
  // Compare the placeholder and the fixed element in viewport coordinates.
  const top = bottom ? edge - root.height : edge
  const crossed = bottom ? root.top >= top : root.top <= top
  if (!crossed || (container && container.height < root.height)) {
    return { fixed: false, height: 0, transform: 0 }
  }
  if (container) {
    const limit = bottom
      ? container.top
      : container.top + container.height - root.height
    if (bottom ? top < limit : top > limit) {
      return { fixed: false, height: 0, transform: limit - root.top }
    }
  }
  return { fixed: true, height: root.height, transform: 0 }
}

function wrapStyle(data: any) {
  return style({
    transform: data.transform
      ? 'translate3d(0, ' + data.transform + 'px, 0)'
      : '',
    top: data.fixed && data.position !== 'bottom' ? data.offsetTop + 'px' : '',
    bottom:
      data.fixed && data.position === 'bottom' ? data.offsetBottom + 'px' : '',
    'z-index': data.zIndex,
  })
}

function containerStyle(data: any) {
  return style({
    height: data.fixed ? data.height + 'px' : '',
    'z-index': data.zIndex,
  })
}

export { layout, wrapStyle, containerStyle }
