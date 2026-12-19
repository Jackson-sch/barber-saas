'use client'

import React, { useEffect } from 'react'
import {
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    text: sortFn_text,
  },
})

export type DataTableFeatures = typeof dataTableFeatures

export interface PaginationBarProps {
  pageIndex: number
  pageSize: number
  pageCount: number
  totalRows: number
  pageSizeOptions?: number[]
  itemLabel?: string
  sizeLabel?: string
  onPageIndexChange: (index: number) => void
  onPageSizeChange: (size: number) => void
  className?: string
}

/**
 * Barra de paginación reutilizable para tablas de TanStack y vistas en tarjetas.
 */
export function PaginationBar({
  pageIndex,
  pageSize,
  pageCount,
  totalRows,
  pageSizeOptions = [10, 20, 30, 50],
  itemLabel = 'registros',
  sizeLabel = 'Filas:',
  onPageIndexChange,
  onPageSizeChange,
  className = '',
}: PaginationBarProps) {
  const safePageCount = Math.max(1, pageCount)
  const canPrevious = pageIndex > 0
  const canNext = pageIndex < safePageCount - 1
  const startRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const endRow = Math.min(totalRows, (pageIndex + 1) * pageSize)

  return (
    <div
      className={`px-4 py-3 bg-[#090A0E]/80 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${className}`}
    >
      <div className="flex items-center flex-wrap gap-3 text-neutral-400">
        <span>
          Mostrando <strong className="text-white">{startRow}</strong>–
          <strong className="text-white">{endRow}</strong> de{' '}
          <strong className="text-white">{totalRows}</strong> {itemLabel}
        </span>

        <div className="inline-flex items-center gap-1.5 text-neutral-400">
          <span>{sizeLabel}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger
              aria-label={`Cantidad de ${itemLabel} por página`}
              className="w-auto min-w-[60px] px-2 py-1 rounded-lg bg-[#0D0E15] text-xs font-mono"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onPageIndexChange(0)}
          disabled={!canPrevious}
          aria-label="Primera página"
          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageIndexChange(Math.max(0, pageIndex - 1))}
          disabled={!canPrevious}
          aria-label="Página anterior"
          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-2.5 text-xs font-mono text-neutral-300 whitespace-nowrap">
          Página <strong className="text-amber-400">{pageIndex + 1}</strong> de{' '}
          <strong className="text-white">{safePageCount}</strong>
        </span>

        <button
          type="button"
          onClick={() => onPageIndexChange(Math.min(safePageCount - 1, pageIndex + 1))}
          disabled={!canNext}
          aria-label="Página siguiente"
          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageIndexChange(safePageCount - 1)}
          disabled={!canNext}
          aria-label="Última página"
          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export interface DataTableProps<TData extends RowData> {
  data: TData[]
  columns: Array<ColumnDef<DataTableFeatures, TData, any>>
  defaultPageSize?: number
  pageSizeOptions?: number[]
  emptyState?: React.ReactNode
  itemLabel?: string
}

/**
 * Tabla de datos reutilizable basada en TanStack Table v9 con ordenamiento y paginación.
 */
export default function DataTable<TData extends RowData>({
  data,
  columns,
  defaultPageSize = 10,
  pageSizeOptions = [10, 20, 30, 50],
  emptyState,
  itemLabel = 'registros',
}: DataTableProps<TData>) {
  const table = useTable(
    {
      features: dataTableFeatures,
      columns,
      data,
      initialState: {
        pagination: {
          pageIndex: 0,
          pageSize: defaultPageSize,
        },
      },
    },
    (state) => state
  )

  const pageIndex = table.state.pagination.pageIndex
  const pageSize = table.state.pagination.pageSize
  const pageCount = table.getPageCount()
  const totalRows = data.length

  useEffect(() => {
    if (pageCount > 0 && pageIndex >= pageCount) {
      table.setPageIndex(0)
    } else if (pageCount === 0 && pageIndex !== 0) {
      table.setPageIndex(0)
    }
  }, [pageCount, pageIndex, table])

  if (totalRows === 0 && emptyState) {
    return <>{emptyState}</>
  }

  return (
    <div className="rounded-2xl bg-[#0D0E15] border border-white/[0.08] overflow-hidden shadow-xl shadow-black/30">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-[#090A0E] border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-neutral-400"
              >
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  return (
                    <th key={header.id} className="px-4 py-3 font-semibold whitespace-nowrap">
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`inline-flex items-center gap-1.5 transition cursor-pointer select-none ${
                            sorted ? 'text-amber-300' : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          <table.FlexRender header={header} />
                          {sorted === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-amber-400" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-neutral-600" />
                          )}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-white/[0.06] text-xs">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-white/[0.025] transition-colors"
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-middle">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <PaginationBar
        pageIndex={pageIndex}
        pageSize={pageSize}
        pageCount={pageCount}
        totalRows={totalRows}
        pageSizeOptions={pageSizeOptions}
        itemLabel={itemLabel}
        onPageIndexChange={(idx) => table.setPageIndex(idx)}
        onPageSizeChange={(size) => table.setPageSize(size)}
      />
    </div>
  )
}
