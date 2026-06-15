// CalendarWidget — month calendar with todo dot markers and date filtering
//
// Rubber duck fixes applied:
// W-1: Day cells use role="gridcell" so getAllByRole('gridcell') works in tests
// W-2: today prop is injectable (default: new Date().toISOString().slice(0,10))
//      so tests can pin date to 2026-06-15 via the env VITE_TODAY or the prop

import React, { useState } from 'react'
import { useStore } from '@/hooks/AppStoreContext'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CalendarWidgetProps {
  /** Override "today" date (YYYY-MM-DD). Defaults to actual today. Used in tests to pin date. */
  today?: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

/** Returns YYYY-MM-DD for year+month+day */
function toISO(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Number of days in a given month */
function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

/** Day of week (0=Sun) for the first day of the month */
function firstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay()
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CalendarWidget({ today }: CalendarWidgetProps) {
  const { todos, filterState, updateFilter } = useStore()

  // Pin today: prop > env > actual
  const todayStr = today ?? (import.meta.env?.VITE_TODAY as string | undefined) ?? new Date().toISOString().slice(0, 10)

  // Parse today to get initial year/month
  const [todayYear, todayMonth] = todayStr.split('-').map(Number) as [number, number]
  const [viewYear, setViewYear] = useState(todayYear)
  const [viewMonth, setViewMonth] = useState(todayMonth - 1) // 0-indexed

  const selectedDate = filterState.calendarDate

  // Build set of dates that have todos with due dates in the current view month
  const dueDatesInView = new Set(
    todos
      .filter(t => t.dueDate && t.dueDate.startsWith(`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`))
      .map(t => t.dueDate as string)
  )

  function goToPrev() {
    // If there's a selected date, clear it when navigating away
    if (selectedDate) updateFilter({ calendarDate: null })
    if (viewMonth === 0) {
      setViewYear(y => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth(m => m - 1)
    }
  }

  function goToNext() {
    if (selectedDate) updateFilter({ calendarDate: null })
    if (viewMonth === 11) {
      setViewYear(y => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth(m => m + 1)
    }
  }

  function handleDayClick(dateStr: string) {
    if (selectedDate === dateStr) {
      updateFilter({ calendarDate: null })
    } else {
      updateFilter({ calendarDate: dateStr })
    }
  }

  const days = daysInMonth(viewYear, viewMonth)
  const offset = firstDayOfWeek(viewYear, viewMonth)

  // Build grid cells: empty offset cells + day cells
  const cells: Array<{ day: number | null; dateStr: string | null }> = []
  for (let i = 0; i < offset; i++) {
    cells.push({ day: null, dateStr: null })
  }
  for (let d = 1; d <= days; d++) {
    cells.push({ day: d, dateStr: toISO(viewYear, viewMonth, d) })
  }

  return (
    <div style={{ padding: '12px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <button
          aria-label="Previous month"
          onClick={goToPrev}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '1.1rem', padding: '4px 8px', borderRadius: '6px',
          }}
        >
          ‹
        </button>
        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          aria-label="Next month"
          onClick={goToNext}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '1.1rem', padding: '4px 8px', borderRadius: '6px',
          }}
        >
          ›
        </button>
      </div>

      {/* Grid */}
      <table role="grid" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <thead>
          <tr>
            {DAY_HEADERS.map(h => (
              <th
                key={h}
                role="columnheader"
                style={{
                  textAlign: 'center', fontSize: '0.7rem', fontWeight: 700,
                  color: 'var(--color-surface-text-muted, #636366)',
                  paddingBottom: 4, textTransform: 'uppercase',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.ceil(cells.length / 7) }, (_, weekIdx) => (
            <tr key={weekIdx}>
              {cells.slice(weekIdx * 7, weekIdx * 7 + 7).map((cell, colIdx) => {
                const isToday = cell.dateStr === todayStr
                const isSelected = cell.dateStr === selectedDate
                const hasDot = cell.dateStr ? dueDatesInView.has(cell.dateStr) : false

                return (
                  <td
                    key={colIdx}
                    role="gridcell"
                    data-testid={cell.dateStr ? `calendar-day-${cell.dateStr}` : undefined}
                    data-today={isToday ? 'true' : undefined}
                    data-selected={isSelected ? 'true' : undefined}
                    onClick={() => cell.dateStr && handleDayClick(cell.dateStr)}
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      padding: '3px 0',
                      cursor: cell.dateStr ? 'pointer' : 'default',
                    }}
                  >
                    {cell.day !== null && (
                      <div
                        style={{
                          display: 'inline-flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          justifyContent: 'center',
                          background: isSelected
                            ? 'var(--color-brand-primary-light, #0062CC)'
                            : isToday
                            ? 'rgba(0,98,204,0.15)'
                            : 'transparent',
                          color: isSelected ? '#fff' : undefined,
                          fontWeight: isToday || isSelected ? 700 : 400,
                          fontSize: '0.8rem',
                          position: 'relative',
                        }}
                      >
                        {cell.day}
                        {hasDot && (
                          <span
                            data-testid="dot-marker"
                            style={{
                              display: 'block',
                              width: 4, height: 4,
                              borderRadius: '50%',
                              background: isSelected ? '#fff' : 'var(--color-brand-primary-light, #0062CC)',
                              marginTop: 1,
                            }}
                          />
                        )}
                      </div>
                    )}
                  </td>
                )
              })}
              {/* Pad row to 7 cells if last row is incomplete */}
              {cells.slice(weekIdx * 7, weekIdx * 7 + 7).length < 7 &&
                Array.from({ length: 7 - cells.slice(weekIdx * 7, weekIdx * 7 + 7).length }, (_, i) => (
                  <td key={`pad-${i}`} role="gridcell" style={{ padding: '3px 0' }} />
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
