import { useEffect, useMemo, useRef } from 'react'
import { BaseRecord } from '../../types/waterfall-flow'
import {
  Gutter,
  WaterfallFlowColumn,
  WaterfallFlowItemAttributes,
  WaterfallFlowItemSize,
} from './types'
import { useNextTick } from './hooks/useNextTick'
import { useForceUpdate, usePersistFn } from './hooks'

/**
 * @description 当某一项的size变化时的回调
 * @param item 变化的项
 * @param size 变化后的size
 */
export type OnResize<TRecord> = (
  item: TRecord,
  size: WaterfallFlowItemSize,
) => void
/**
 * @description 当某一项被移除时的回调
 * @param item 被移除的项
 */
export type OnRemove<TRecord> = (item: TRecord) => void

type AttributesRes<TRecord> = [
  number,
  Record<string, WaterfallFlowItemAttributes>,
  {
    onResize: OnResize<TRecord>
    onRemove: OnRemove<TRecord>
  },
]

export const useWaterfallAttributes = <TRecord extends BaseRecord>(
  columnNum: number,
  gutter: Gutter,
): AttributesRes<TRecord> => {
  const forceUpdate = useForceUpdate()

  const [horizontalGutter, verticalGutter] = useMemo(() => {
    if (Array.isArray(gutter)) {
      return gutter
    }
    if (typeof gutter === 'number') {
      return [gutter, gutter]
    }
    return [0, 0]
  }, [gutter])

  // 记录每一项的位置信息
  const attributesRef = useRef(new Map<string, WaterfallFlowItemAttributes>())
  const columnsRef = useRef<WaterfallFlowColumn[]>(
    [...Array(columnNum)].map(() => ({ height: 0, items: [] })),
  )

  // 图片加载和尺寸监听可能在同一轮上报同一项。保留首次入队顺序和最后一次尺寸。
  const pendingSizesRef = useRef(new Map<string, WaterfallFlowItemSize>())

  useEffect(() => {
    attributesRef.current = new Map<string, WaterfallFlowItemAttributes>()
    columnsRef.current = [...Array(columnNum)].map(() => ({
      height: 0,
      items: [],
    }))
    forceUpdate()
  }, [columnNum, forceUpdate])

  const initItem = usePersistFn((key: string, size: WaterfallFlowItemSize) => {
    const columnHeights = columnsRef.current.map((column) => column.height)
    const minHeight = Math.min(...columnHeights)
    const minHeightIndex = columnHeights.indexOf(minHeight)
    const increaseHeight = minHeight ? verticalGutter : 0
    attributesRef.current.set(key, {
      // 计算每一项的位置、宽高、列索引
      key,
      left: minHeightIndex * (size.width + horizontalGutter),
      top: minHeight + increaseHeight,
      width: size.width,
      height: size.height,
      columnIndex: minHeightIndex,
    })
    columnsRef.current[minHeightIndex]!.height += size.height + increaseHeight
    columnsRef.current[minHeightIndex]!.items.push(key)
  })

  // 从实际保留的项计算列高，间距只加在两项之间。
  const refreshColumn = usePersistFn((column: WaterfallFlowColumn) => {
    let height = 0
    column.items.forEach((key) => {
      const item = attributesRef.current.get(key)!
      const top = height ? height + verticalGutter : 0
      if (item.top !== top) {
        attributesRef.current.set(key, { ...item, top })
      }
      height = top + item.height
    })
    column.height = height
  })

  useNextTick(() => {
    const pending = pendingSizesRef.current
    if (!pending.size) {
      return
    }

    // 保持先放置新项、再更新已有列的顺序，每列至多重算一次。
    const changedColumns = new Set<number>()
    pending.forEach((size, key) => {
      const item = attributesRef.current.get(key)
      if (!item) {
        initItem(key, size)
        return
      }
      const { columnIndex } = item
      attributesRef.current.set(key, {
        ...item,
        width: size.width,
        height: size.height,
        left: columnIndex * (size.width + horizontalGutter),
      })
      if (item.height !== size.height) {
        changedColumns.add(columnIndex)
      }
    })
    pending.clear()
    changedColumns.forEach((index) => refreshColumn(columnsRef.current[index]!))
    forceUpdate()
  })

  const onResize = usePersistFn(
    (item: TRecord, size: WaterfallFlowItemSize) => {
      if (!(size?.width ?? size?.height ?? false)) {
        return
      }
      pendingSizesRef.current.set(item.key, size)
      forceUpdate()
    },
  )

  const onRemove = usePersistFn((item: TRecord) => {
    pendingSizesRef.current.delete(item.key)
    const positionItem = attributesRef.current.get(item.key)
    if (!positionItem) {
      return
    }
    const column = columnsRef.current[positionItem.columnIndex]!
    column.items.splice(column.items.indexOf(item.key), 1)
    attributesRef.current.delete(item.key)
    refreshColumn(column)
    forceUpdate()
  })

  const positionRecord: Record<string, WaterfallFlowItemAttributes> =
    Object.assign(
      {},
      ...[...attributesRef.current.entries()].map(([key, value]) => {
        return { [key]: value }
      }),
    )

  const columnHeights = columnsRef.current.map((column) => column.height)
  const containerHeight = Math.max(...columnHeights)

  return [containerHeight, positionRecord, { onResize, onRemove }]
}
