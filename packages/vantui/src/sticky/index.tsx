import { useCallback, useEffect, useRef, useState } from 'react'
import { View } from '@tarojs/components'
import { useResize } from '@tarojs/taro'
import * as utils from '../wxs/utils'
import { getRect, getWindowInfo } from '../common/utils'
import { StickyProps } from '../../types/sticky'
import { get } from '../default-props'
import { usePageScroll } from './../mixins/page-scroll'
import * as computed from './wxs'

export function Sticky(props: StickyProps) {
  const indexRef = useRef(`${+new Date()}${Math.ceil(Math.random() * 10000)}`)
  const [state, setState] = useState({ height: 0, fixed: false, transform: 0 })
  const [d] = useState(get().Sticky)
  const {
    zIndex,
    position = 'top',
    offsetTop = 0,
    offsetBottom = 0,
    scrollTop,
    disabled,
    container,
    onScroll,
    style,
    className,
    children,
    rectWrapper = '',
    ...others
  } = {
    ...d,
    ...props,
  }
  const ref = useRef({ scrollTop, requested: 0, applied: 0 })

  const onMyScroll = useCallback(
    function (value?: number) {
      const current = ref.current
      const sequence = ++current.requested
      const y = value ?? current.scrollTop
      current.scrollTop = y

      function update(next: typeof state) {
        setState((prev) =>
          prev.fixed === next.fixed &&
          prev.height === next.height &&
          prev.transform === next.transform
            ? prev
            : next,
        )
        onScroll?.({ detail: { scrollTop: y, isFixed: next.fixed } })
      }

      if (disabled) {
        current.applied = sequence
        update({ fixed: false, height: 0, transform: 0 })
        return
      }

      const bottom = position === 'bottom'
      const edge = bottom
        ? getWindowInfo().windowHeight - offsetBottom
        : offsetTop
      const node = container?.()
      const bounds =
        node &&
        new Promise((resolve) =>
          node.boundingClientRect().exec((rect: any = []) => resolve(rect[0])),
        )

      Promise.all([
        getRect(null, `#sticky-com-index${indexRef.current}`, rectWrapper),
        bounds,
      ])
        .then(([root, limit]: any) => {
          // Selector queries can finish out of order during a fast scroll.
          if (sequence <= current.applied) return
          current.applied = sequence
          if (!root || (container && !limit)) return
          update(computed.layout(root, edge, bottom, limit))
        })
        .catch((e) => console.log(e))
    },
    [
      container,
      disabled,
      offsetBottom,
      offsetTop,
      onScroll,
      position,
      rectWrapper,
    ],
  )

  useEffect(
    function () {
      const current = ref.current
      onMyScroll(scrollTop)
      return () => {
        current.applied = current.requested
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      scrollTop,
      container,
      disabled,
      offsetTop,
      offsetBottom,
      position,
      rectWrapper,
    ],
  )

  usePageScroll(function (e: any) {
    onMyScroll(e.scrollTop)
  })

  useResize(() => {
    if (position === 'bottom') onMyScroll()
  })

  return (
    <View
      id={`sticky-com-index${indexRef.current}`}
      className={' van-sticky ' + (className || '')}
      style={utils.style([
        computed.containerStyle({
          fixed: state.fixed,
          height: state.height,
          zIndex,
        }),
        style,
      ])}
      {...others}
    >
      <View
        className={
          utils.bem('sticky-wrap', {
            fixed: state.fixed,
          }) + ` ${className || ''}`
        }
        style={utils.style([
          computed.wrapStyle({
            fixed: state.fixed,
            position,
            offsetTop,
            offsetBottom,
            transform: state.transform,
            zIndex,
          }),
          style,
        ])}
      >
        {children}
      </View>
    </View>
  )
}
export default Sticky
