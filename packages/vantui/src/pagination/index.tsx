import { View } from '@tarojs/components'
import React, { useState } from 'react'
import { PaginationProps } from '../../types/pagination'
import { get } from '../default-props'

const clsPrefix = 'van-pagination'

export function Pagination(
  props: Partial<PaginationProps> &
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
) {
  const [d] = useState(get().Pagination)
  const {
    modelValue,
    mode = 'multi',
    prevText = '上一页',
    nextText = '下一页',
    pageCount = '',
    totalItems = '0',
    itemsPerPage = '10',
    showPageSize = '5',
    onChange,
    updatecurrent,
    forceEllipses = false,
    pageNodeRender,
    defaultValue = 1,
    className = (item: any) => {
      return item.text
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ...rest
  } = {
    ...d,
    ...props,
  }

  const controlled = props.modelValue !== undefined
  const [innerPage, setInnerPage] = useState(() => Number(defaultValue) || 1)
  const totalPages =
    Number(pageCount) || Math.ceil(Number(totalItems) / Number(itemsPerPage))
  const count = Math.max(1, totalPages || 1)
  const currentPage = controlled
    ? Number(modelValue) || 1
    : Math.min(count, Math.max(1, innerPage))

  // 页码列表、简单模式和翻页按钮共用同一个当前页。
  const computedPages = () => {
    if (mode == 'simple') return []
    const items: any[] = []
    const pageSize = Number(showPageSize) // 展示的页面个数
    let startPage = 1
    let endPage = count
    const partialShow = count > pageSize
    if (partialShow) {
      // 选中的page在展示的page中间
      startPage = Math.max(currentPage - Math.floor(pageSize / 2), 1)
      endPage = startPage + pageSize - 1
      if (endPage > count) {
        endPage = count
        startPage = endPage - pageSize + 1
      }
    }
    // 遍历生成数组
    for (let i = startPage; i <= endPage; i++) {
      const page = setPage(i, i, currentPage == i)
      items.push(page)
    }
    // 判断是否有折叠
    if (partialShow && pageSize > 0 && forceEllipses) {
      if (startPage > 1) {
        const prevPage = setPage(startPage - 1, '...')
        items.unshift(prevPage)
      }
      if (endPage < count) {
        const nextPage = setPage(endPage + 1, '...')
        items.push(nextPage)
      }
    }
    return items
  }
  // 点击选择page
  const selectPage = (curPage: number, isSelect: boolean) => {
    if (curPage > count || curPage < 1) return
    if (!controlled) setInnerPage(curPage)
    if (curPage != currentPage) {
      updatecurrent && updatecurrent(curPage)
    }
    if (isSelect) onChange && onChange(curPage)
  }
  // set page 对象
  const setPage = (number: any, text: any, active?: any) => {
    return { number, text, active }
  }

  const pages = computedPages()

  return (
    <View className={`${clsPrefix} ${className}`} {...rest}>
      <View
        className={`${clsPrefix}-prev  ${
          mode == 'multi' ? '' : 'simple-border'
        } ${currentPage == 1 ? 'disabled' : ''}`}
        onClick={() => selectPage(Number(currentPage) - 1, true)}
      >
        {prevText}
      </View>
      {mode == 'multi' ? (
        <View className={`${clsPrefix}-contain`}>
          {pages.map((item: any, index: number) => {
            return (
              <View
                key={`${index}pagination`}
                className={`${clsPrefix}-item ${item.active ? 'active' : ''}`}
                onClick={() =>
                  !item.active ? selectPage(item.number, true) : ''
                }
              >
                {pageNodeRender ? pageNodeRender(item) : item.text}
              </View>
            )
          })}
        </View>
      ) : (
        ''
      )}
      {mode == 'simple' ? (
        <View className={`${clsPrefix}-contain`}>
          <View className={`${clsPrefix}-simple`}>
            {currentPage}/{count}
          </View>
        </View>
      ) : (
        ''
      )}
      <View
        className={`${clsPrefix}-next  ${
          Number(currentPage) >= count ? 'disabled' : ''
        }`}
        onClick={() => selectPage(Number(currentPage) + 1, true)}
      >
        {nextText}
      </View>
    </View>
  )
}

export default Pagination
