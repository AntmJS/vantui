import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { isObj } from './../common/validator'
import { TransitionProps } from './../../types/mixins/transition'
const getClassNames = (name: string) => ({
  enter: `van-${name}-enter van-${name}-enter-active enter-class enter-active-class`,
  'enter-to': `van-${name}-enter-to van-${name}-enter-active enter-to-class enter-active-class`,
  leave: `van-${name}-leave van-${name}-leave-active leave-class leave-active-class`,
  'leave-to': `van-${name}-leave-to van-${name}-leave-active leave-to-class leave-active-class`,
})
export function useTransition({
  show = false,
  duration = 300,
  name = 'fade',
  onBeforeEnter,
  onBeforeLeave,
  onAfterEnter,
  onAfterLeave,
  onEnter,
  onLeave,
  enterClass,
  enterActiveClass,
  enterToClass,
  leaveClass,
  leaveActiveClass,
  leaveToClass,
}: TransitionProps) {
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [display, setDisplay] = useState(false)
  const [inited, setInited] = useState(false)
  const [currentDuration, setCurrentDuration] = useState(0)
  const [classes, setClasses] = useState('')
  const classNames = useMemo(() => {
    const names = getClassNames(name)
    if (!name) {
      names['enter'] += ` ${enterClass ?? ''}`
      names['enter-to'] += `${enterToClass ?? ''} ${enterActiveClass ?? ''} `
      names['leave'] += `  ${leaveClass ?? ''}`
      names['leave-to'] += ` ${leaveToClass ?? ''} ${leaveActiveClass ?? ''}`
    }
    return names
  }, [
    enterActiveClass,
    enterClass,
    enterToClass,
    leaveActiveClass,
    leaveClass,
    leaveToClass,
    name,
  ])
  const onTransitionEnd = useCallback(() => {
    // Popup also receives native transitionend. Only the active timer may finish.
    if (endTimer.current === null) return
    clearTimeout(endTimer.current)
    endTimer.current = null
    if (show) {
      onAfterEnter?.()
    } else {
      onAfterLeave?.()
      setDisplay(false)
    }
  }, [onAfterEnter, onAfterLeave, show])

  useEffect(() => {
    if (!show && !display) return

    // Each visibility change owns both frames and its fallback timer. Checking
    // only the direction misses an enter → leave → enter within the same frame.
    let cancelled = false
    const phase = show ? 'enter' : 'leave'
    const ms = isObj(duration) ? (duration as any)[phase] : duration
    const before = show ? onBeforeEnter : onBeforeLeave
    before?.()

    requestAnimationFrame(() => {
      if (cancelled) return
      if (show) {
        onEnter?.()
        setInited(true)
        setDisplay(true)
      } else {
        onLeave?.()
      }
      setClasses(classNames[phase])
      setCurrentDuration(ms)

      requestAnimationFrame(() => {
        if (cancelled) return
        endTimer.current = setTimeout(onTransitionEnd, ms)
        setClasses(show ? classNames['enter-to'] : classNames['leave-to'])
      })
    })

    return () => {
      cancelled = true
      if (endTimer.current !== null) {
        clearTimeout(endTimer.current)
        endTimer.current = null
      }
    }
    // Only visibility changes start a transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  return {
    display,
    inited,
    currentDuration,
    classes,
    onTransitionEnd,
  }
}
