'use client'

import * as React from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Locale,
} from 'react-day-picker'
import { cn } from '@/lib/utils'

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  locale,
  formatters,
  components,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        'group/calendar p-3 [--cell-size:2.25rem] [--cell-radius:0.625rem] bg-transparent',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-fit', defaultClassNames.root),
        months: cn('relative flex flex-col gap-4 md:flex-row', defaultClassNames.months),
        month: cn('flex w-full flex-col gap-3', defaultClassNames.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
          defaultClassNames.nav
        ),
        button_previous: cn(
          'inline-flex items-center justify-center size-(--cell-size) rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300 hover:text-white light:bg-white light:hover:bg-slate-100 light:border-slate-200 light:text-slate-700 light:hover:text-slate-950 p-0 select-none transition cursor-pointer disabled:opacity-40 aria-disabled:opacity-40 aria-disabled:pointer-events-none',
          defaultClassNames.button_previous
        ),
        button_next: cn(
          'inline-flex items-center justify-center size-(--cell-size) rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300 hover:text-white light:bg-white light:hover:bg-slate-100 light:border-slate-200 light:text-slate-700 light:hover:text-slate-950 p-0 select-none transition cursor-pointer disabled:opacity-40 aria-disabled:opacity-40 aria-disabled:pointer-events-none',
          defaultClassNames.button_next
        ),
        month_caption: cn(
          'flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)',
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          'flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium',
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          'relative rounded-(--cell-radius)',
          defaultClassNames.dropdown_root
        ),
        dropdown: cn('absolute inset-0 opacity-0', defaultClassNames.dropdown),
        caption_label: cn(
          'text-sm font-semibold capitalize text-white light:text-slate-950 select-none',
          captionLayout === 'label'
            ? ''
            : 'flex items-center gap-1 rounded-(--cell-radius) [&>svg]:size-3.5',
          defaultClassNames.caption_label
        ),
        month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
        weekdays: cn('flex', defaultClassNames.weekdays),
        weekday: cn(
          'flex-1 text-[11px] font-mono font-medium uppercase text-neutral-500 light:text-slate-400 text-center select-none',
          defaultClassNames.weekday
        ),
        week: cn('mt-1.5 flex w-full', defaultClassNames.week),
        week_number_header: cn('w-(--cell-size) select-none', defaultClassNames.week_number_header),
        week_number: cn(
          'text-[11px] text-neutral-500 light:text-slate-400 select-none',
          defaultClassNames.week_number
        ),
        day: cn(
          'group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none',
          defaultClassNames.day
        ),
        range_start: cn('rounded-l-(--cell-radius)', defaultClassNames.range_start),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn('rounded-r-(--cell-radius)', defaultClassNames.range_end),
        today: cn(
          'rounded-(--cell-radius) bg-white/[0.08] text-amber-400 font-bold light:bg-slate-100 light:text-slate-950',
          defaultClassNames.today
        ),
        outside: cn(
          'text-neutral-600 opacity-50 light:text-slate-400',
          defaultClassNames.outside
        ),
        disabled: cn(
          'text-neutral-600 opacity-35 light:text-slate-300',
          defaultClassNames.disabled
        ),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className: rootClassName, rootRef, ...rootProps }) => (
          <div data-slot="calendar" ref={rootRef} className={cn(rootClassName)} {...rootProps} />
        ),
        Chevron: ({ className: chevronClassName, orientation, ...chevronProps }) => {
          if (orientation === 'left') {
            return <ChevronLeft className={cn('size-4', chevronClassName)} {...chevronProps} />
          }
          if (orientation === 'right') {
            return <ChevronRight className={cn('size-4', chevronClassName)} {...chevronProps} />
          }
          return <ChevronDown className={cn('size-4', chevronClassName)} {...chevronProps} />
        },
        DayButton: (dayButtonProps) => <CalendarDayButton locale={locale} {...dayButtonProps} />,
        WeekNumber: ({ children, ...weekNumberProps }) => (
          <td {...weekNumberProps}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">
              {children}
            </div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <button
      ref={ref}
      type="button"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) items-center justify-center rounded-(--cell-radius) text-xs font-medium leading-none transition cursor-pointer text-neutral-200 hover:bg-white/[0.08] hover:text-white light:text-slate-800 light:hover:bg-slate-100 light:hover:text-slate-950 disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 light:focus-visible:ring-slate-900/25 data-[selected-single=true]:bg-amber-500 data-[selected-single=true]:text-black data-[selected-single=true]:font-bold data-[selected-single=true]:hover:bg-amber-400 light:data-[selected-single=true]:bg-[#0F172A] light:data-[selected-single=true]:text-white light:data-[selected-single=true]:hover:bg-slate-800 light:data-[selected-single=true]:shadow-sm',
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
