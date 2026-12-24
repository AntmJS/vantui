import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { View, Text } from '@tarojs/components'
import { Loading } from '../loading'
import { getRect } from '../common/utils'
import { IPullToRefreshProps } from '../../types/index'
import { get } from '../default-props'

let initIndex = 0
const clsPrefix = 'van-pull-to-refresh'
type IStatus = 'pull' | 'release' | 'loading' | 'success'
const SUCESS_DURATION = 1000
const TOUCH_MIN_TIME = 400

export default function PullToRefresh(props: IPullToRefreshProps) {
  const [d] = useState(get().PullToRefresh)
  const {
    children,
    loadingText = '加载中...',
    successText = '刷新成功',
    pullText = '下拉刷新',
    releaseText = '松开刷新',
    headHeight = 60,
    renderLoading,
    onRefresh,
    touchMaxStart = 300,
    disable = false,
    successDuration = SUCESS_DURATION,
    touchMinTime = TOUCH_MIN_TIME,
    rectWrapper,
  } = {
    ...d,
    ...props,
  }
  const [statusHeight, setStatusHeight] = useState(0)
  const [status, setStatus] = useState<IStatus>('pull') // 待拖拽
  const [componentIndex] = useState(initIndex++)
  const touch = useRef<{
    start: number
    time: number
    ready: boolean
  } | null>(null)

  const renderHeight = useMemo(() => {
    return statusHeight > headHeight ? headHeight : statusHeight
  }, [headHeight, statusHeight])

  const rendermarginTop = useMemo(() => {
    let marginTop = 0
    const ly = statusHeight - headHeight
    if (ly > 30) {
      marginTop = 30
    }

    return marginTop
  }, [headHeight, statusHeight])

  const reset = useCallback(() => {
    touch.current = null
    setStatusHeight(0)
    setStatus('pull')
  }, [])

  const onTouchStart = useCallback(
    async function (event) {
      if (disable || status !== 'pull') return

      const start = event.touches[0].clientY
      const gesture = { start, time: Date.now(), ready: false }
      touch.current = gesture

      // 滚动后刷新头的位置会变化，异步测量结果只对本次手势生效。
      const rect: any = await getRect(
        null,
        `.${clsPrefix}-status${componentIndex}`,
        rectWrapper,
      ).catch(() => null)
      if (!rect || rect.top < 0) return
      const offset = start - rect.top
      gesture.ready = offset >= 0 && offset < touchMaxStart
    },
    [componentIndex, disable, rectWrapper, status, touchMaxStart],
  )

  const onTouchMove = useCallback(
    function (event) {
      const gesture = touch.current
      if (
        !disable &&
        gesture?.ready &&
        Date.now() - gesture.time > touchMinTime &&
        (status === 'pull' || status === 'release')
      ) {
        event.preventDefault()
        event.stopPropagation()
        let y = event.touches[0].clientY - gesture.start
        if (y < 0) y = 0

        setStatusHeight(y)
      }
    },
    [disable, status, touchMinTime],
  )

  const onTouchCancel = useCallback(() => {
    if (touch.current) reset()
  }, [reset])

  const onTouchEnd = useCallback(async () => {
    if (!touch.current) return
    touch.current = null
    if (!disable && status === 'release' && rendermarginTop === 30) {
      setStatus('loading')
      setStatusHeight(headHeight)
      try {
        await onRefresh()
      } catch (error) {
        reset()
        throw error
      }
      setStatus('success')
      setTimeout(() => {
        reset()
      }, successDuration)
    } else {
      reset()
    }
  }, [
    disable,
    headHeight,
    onRefresh,
    rendermarginTop,
    reset,
    status,
    successDuration,
  ])

  useEffect(() => {
    if (rendermarginTop === 30) {
      setStatus('release')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendermarginTop])

  return (
    <View
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchCancel}
      className={`${clsPrefix}`}
    >
      <View
        className={`${clsPrefix}-status ${clsPrefix}-status${componentIndex}`}
        style={{
          height: renderHeight,
          lineHeight: renderHeight,
          marginTop: rendermarginTop,
        }}
      >
        {status === 'loading' && (
          <>
            {renderLoading || (
              <>
                <Loading size={30}></Loading>
                <Text style={{ paddingLeft: 8 }}>{loadingText}</Text>
              </>
            )}
          </>
        )}
        {status === 'release' && releaseText}
        {status === 'pull' && pullText}
        {status === 'success' && successText}
      </View>
      {children}
    </View>
  )
}
