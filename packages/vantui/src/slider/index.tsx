import React, { useState, useEffect, useCallback, useRef } from 'react'
import { ITouchEvent, View } from '@tarojs/components'
import { nextTick } from '@tarojs/taro'
import * as utils from '../wxs/utils'
import { style } from '../wxs/style'
import { SliderProps } from '../../types/slider'
import { canIUseModel } from '../common/version'
import { getRect, addUnit } from '../common/utils'

import { get } from '../default-props'

const MIN_DISTANCE = 10

function decimalPlaces(value: number) {
  const [base = '', exponent = '0'] = String(value).split('e')
  return Math.max(0, (base.split('.')[1]?.length || 0) - Number(exponent))
}

function getDirection(x: number, y: number) {
  if (x > y && x > MIN_DISTANCE) {
    return 'horizontal'
  }
  if (y > x && y > MIN_DISTANCE) {
    return 'vertical'
  }
  return ''
}

export function Slider(props: SliderProps) {
  const [d] = useState(get().Slider)
  const {
    range,
    disabled,
    activeColor,
    inactiveColor,
    max = 100,
    min = 0,
    step = 1,
    value = 0,
    barHeight,
    vertical = false,
    onDrag,
    onChange,
    onDragStart,
    onDragEnd,
    className = '',
    renderButton,
    rectWrapper = '',
    ...others
  } = {
    ...d,
    ...props,
  }

  const [barStyle, setBarStyle] = useState<React.CSSProperties>()
  const [wrapperStyle, setWrapperStyle] = useState<React.CSSProperties>()
  const [value_, setValue] = useState<any>()
  const [dragStatus, setDragStatus] = useState<any>()
  const [buttonIndex, setButtonIndex] = useState<any>()
  const [touchState, setTouchState] = useState<any>({})
  const [newValue, setNewValue] = useState<any>({})
  const [startValue, setstartValue] = useState<any>()
  const indexRef = useRef<any>(
    `${+new Date()}${Math.ceil(Math.random() * 10000)}`,
  )

  const [rect, setRect] = useState<any>()

  useEffect(() => {
    setTimeout(() => {
      getRect(null, `.van-slider${indexRef.current}`, rectWrapper).then(
        (rect: any) => {
          setRect(rect)
        },
      )
    }, 600)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resetTouchStatus = useCallback(
    function () {
      setTouchState({
        ...touchState,
        direction: '',
        deltaX: 0,
        deltaY: 0,
        offsetX: 0,
        offsetY: 0,
      })
    },
    [touchState],
  )

  const touchStart = useCallback(
    function (event) {
      resetTouchStatus()
      const touch = event.touches[0]
      setTouchState({
        ...touchState,
        startX: touch.clientX,
        startY: touch.clientY,
      })
    },
    [touchState, resetTouchStatus],
  )

  const touchMove = useCallback(
    function (event) {
      event.preventDefault()
      event.stopPropagation()
      resetTouchStatus()
      const touch = event.touches[0]
      const newTouchState = {
        ...touchState,
        direction:
          touchState.direction ||
          getDirection(touchState.offsetX, touchState.offsetY),
        deltaX: touch.clientX - (touchState.startX || 0),
        deltaY: touch.clientY - (touchState.startY || 0),
        offsetX: Math.abs(touchState.deltaX),
        offsetY: Math.abs(touchState.deltaY),
      }
      nextTick(() => {
        setTouchState(newTouchState)
      })
      return newTouchState
    },
    [touchState, resetTouchStatus],
  )

  const isRange = useCallback<any>(
    function (value: any) {
      return range && Array.isArray(value)
    },
    [range],
  )

  const getScope = useCallback(function (max, min) {
    return Number(max) - Number(min)
  }, [])

  const calcMainAxis = useCallback(
    function (value_) {
      const scope = getScope(max, min)
      if (!scope) return '0%'
      if (isRange(value_)) {
        return `${((value_[1] - value_[0]) * 100) / scope}%`
      }
      return `${((value_ - Number(min)) * 100) / scope}%`
    },
    [getScope, isRange, max, min],
  )

  const calcOffset = useCallback(
    (value_) => {
      const scope = getScope(max, min)
      if (!scope) return '0%'
      if (isRange(value_)) {
        return ((value_[0] - Number(min)) * 100) / scope + '%'
      }
      return '0%'
    },
    [getScope, isRange, max, min],
  )

  const format = useCallback(
    function (value) {
      const bounded = Math.max(min, Math.min(value, max))
      if (
        bounded === min ||
        bounded === max ||
        !Number.isFinite(+step) ||
        step <= 0
      ) {
        return bounded
      }

      // 步长从 min 开始计算；取整后仍可能超过 max。
      const units = (bounded - min) / step
      // 避免 0.15 / 0.1 变成 1.4999999999999998 而向下取整。
      const steps = Number.isInteger(units)
        ? units
        : Math.round(Number(units.toPrecision(15)))
      const snapped = Number(min) + steps * step
      const precision = Math.max(decimalPlaces(min), decimalPlaces(step))
      const result =
        precision <= 20 ? Number(snapped.toFixed(precision)) : snapped
      return Math.max(min, Math.min(result, max))
    },
    [max, min, step],
  )

  const handleOverlap = useCallback<any>(function (value: any) {
    if (value[0] > value[1]) {
      return value.slice(0).reverse()
    }
    return value
  }, [])

  const updateValue = useCallback(
    function (value: any, end?: any, drag?: boolean) {
      if (isRange(value)) {
        value = handleOverlap(value).map((val: any) => format(val))
      } else {
        value = format(value)
      }

      const mainAxis = vertical ? 'height' : 'width'

      setValue(value)

      setWrapperStyle({
        background: inactiveColor || '',
        [vertical ? 'width' : 'height']: addUnit(barHeight) || '',
      })
      const styleBar: any = {
        [mainAxis]: calcMainAxis(value),
        left: vertical ? 0 : calcOffset(value),
        top: vertical ? calcOffset(value) : 0,
      }
      if (drag) styleBar.transition = 'none'
      setBarStyle(styleBar)
      drag ? 'transition: none;' : ''
      if (drag && onDrag) {
        onDrag({ detail: { value: value } } as ITouchEvent)
      }
      if (end && onChange) {
        onChange({ detail: value } as ITouchEvent)
      }
      if ((drag || end) && canIUseModel()) {
        nextTick(() => {
          setValue(value)
        })
      }
    },
    [
      calcMainAxis,
      format,
      handleOverlap,
      isRange,
      onChange,
      onDrag,
      barHeight,
      calcOffset,
      inactiveColor,
      vertical,
    ],
  )

  useEffect(
    function () {
      setValue(value)
      updateValue(value)
    },
    [value, updateValue],
  )

  const onTouchStart = useCallback(
    function (event: any, index?: number): any {
      if (disabled) return
      if (typeof index === 'number') {
        setButtonIndex(index || 0)
      }
      touchStart(event)
      setNewValue(value_)
      if (isRange(value_)) {
        setstartValue(value_.map((val: any) => format(val)))
      } else {
        setstartValue(format(value_))
      }
      setDragStatus('start')
    },
    [disabled, format, isRange, touchStart, value_],
  )

  const getRange = useCallback(
    function () {
      return max - min
    },
    [max, min],
  )

  const onTouchMove = useCallback(
    function (event) {
      event.preventDefault()
      event.stopPropagation()
      if (disabled) return
      if (dragStatus === 'start') {
        if (onDragStart) onDragStart()
      }
      const touchState = touchMove(event)
      setDragStatus('draging')
      let diff = (touchState.deltaX / rect.width) * getRange()
      if (vertical) {
        diff = (touchState.deltaY / rect.height) * getRange()
      }

      const nextValue = isRange(startValue)
        ? startValue.map((v: number, i: number) =>
            i === buttonIndex ? v + diff : v,
          )
        : (startValue || 0) + diff
      setNewValue(nextValue)
      updateValue(nextValue, false, true)
    },
    [
      rect,
      disabled,
      dragStatus,
      touchMove,
      onDragStart,
      getRange,
      vertical,
      isRange,
      startValue,
      updateValue,
      buttonIndex,
    ],
  )

  const onTouchEnd = useCallback(
    function () {
      if (disabled) return
      if (dragStatus === 'draging') {
        updateValue(newValue, true)
        if (onDragEnd) onDragEnd()
      }
    },
    [disabled, dragStatus, newValue, onDragEnd, updateValue],
  )

  const onClick = useCallback(
    function (event: any) {
      event.preventDefault()
      if (disabled) return
      const target = process.env.TARO_ENV === 'h5' ? event : event.detail
      let value =
        (((target.x ?? target.clientX) - rect.left) / rect.width) * getRange() +
        Number(min)

      if (vertical) {
        value =
          (((target.y ?? target.clientY) - rect.top) / rect.height) *
            getRange() +
          Number(min)
      }

      if (isRange(value_)) {
        const [left, right] = value_
        const middle = (left + right) / 2
        if (value <= middle) {
          updateValue([value, right], true)
        } else {
          updateValue([left, value], true)
        }
      } else {
        updateValue(value, true)
      }
    },
    [rect, disabled, getRange, min, vertical, isRange, value_, updateValue],
  )

  return (
    <View
      className={
        ' ' +
        utils.bem('slider', {
          disabled,
          vertical,
        }) +
        ` van-slider${indexRef.current} ` +
        className
      }
      style={utils.style([wrapperStyle, others.style])}
      onClick={onClick}
      {...others}
    >
      <View
        className={utils.bem('slider__bar')}
        style={style({
          ...barStyle,
          backgroundColor: activeColor,
        })}
      >
        {range && (
          <View
            // @ts-ignore
            catchMove
            className={utils.bem('slider__button-wrapper-left')}
            onTouchStart={(e) => onTouchStart(e, 0)}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          >
            <>
              {renderButton || (
                <View className={utils.bem('slider__button')}></View>
              )}
            </>
          </View>
        )}
        {range && (
          <View
            // @ts-ignore
            catchMove
            className={utils.bem('slider__button-wrapper-right')}
            onTouchStart={(e) => onTouchStart(e, 1)}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          >
            <View>
              {renderButton || (
                <View className={utils.bem('slider__button')}></View>
              )}
            </View>
          </View>
        )}
        {!range && (
          <View
            // @ts-ignore
            catchMove
            className={utils.bem('slider__button-wrapper')}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          >
            <View>
              {renderButton || (
                <View className={utils.bem('slider__button')}></View>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  )
}
export default Slider
