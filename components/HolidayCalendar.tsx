'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { getBrowserPreference, PREFERENCES_CHANGED_EVENT, setBrowserPreference } from '@/lib/browser-preferences'

interface CountryOption {
  countryCode: string
  name: string
}

interface Holiday {
  date: string
  name: string
  countryCode: string
  nationalHoliday: boolean
  subdivisionCodes: string[] | null
  holidayTypes: string[]
}

const fallbackCountries: CountryOption[] = [
  { countryCode: 'EE', name: 'Estonia' },
  { countryCode: 'FI', name: 'Finland' },
  { countryCode: 'LT', name: 'Lithuania' },
  { countryCode: 'LV', name: 'Latvia' },
]
const noHolidays: Holiday[] = []

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function toLocalDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(dateKey: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(`${dateKey}T12:00:00`))
}

export default function HolidayCalendar() {
  const today = new Date()
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey(today))
  const [country, setCountry] = useState('LV')
  const [countries, setCountries] = useState(fallbackCountries)
  const [holidayResponse, setHolidayResponse] = useState<{ key: string; holidays: Holiday[]; error: string } | null>(null)
  const [retry, setRetry] = useState(0)
  const pendingFocusDate = useRef<string | null>(null)

  useEffect(() => {
    let savedCountry = ''
    try {
      const saved = getBrowserPreference('holiday-country')
      if (saved && /^[A-Z]{2}$/.test(saved)) savedCountry = saved
    } catch {
      // The calendar still works when browser storage is unavailable.
    }

    const controller = new AbortController()
    fetch('/api/holidays/countries', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Could not load countries.')
        const data = await response.json() as { countries: CountryOption[] }
        if (!Array.isArray(data.countries) || data.countries.length === 0) throw new Error('No countries were returned.')
        const options = data.countries.filter(item => /^[A-Z]{2}$/.test(item.countryCode) && item.name).sort((a, b) => a.name.localeCompare(b.name))
        if (options.length === 0) throw new Error('No countries were returned.')
        setCountries(options)
        setCountry(current => {
          const preferred = savedCountry || current
          return options.some(item => item.countryCode === preferred) ? preferred : options.find(item => item.countryCode === 'LV')?.countryCode || options[0].countryCode
        })
      })
      .catch(() => {
        // Keep nearby-country options available if the country-list request fails.
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    try {
      setBrowserPreference('holiday-country', country)
    } catch {
      // The selected country remains usable for this visit.
    }
  }, [country])

  useEffect(() => {
    const saveCurrentCountry = () => setBrowserPreference('holiday-country', country)
    window.addEventListener(PREFERENCES_CHANGED_EVENT, saveCurrentCountry)
    return () => window.removeEventListener(PREFERENCES_CHANGED_EVENT, saveCurrentCountry)
  }, [country])

  useEffect(() => {
    const controller = new AbortController()
    const year = month.getFullYear()
    const key = `${country}:${year}:${retry}`

    fetch(`/api/holidays?country=${country}&year=${year}`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json() as { holidays?: Holiday[]; error?: string }
        if (!response.ok) throw new Error(data.error || 'Could not load public holidays.')
        setHolidayResponse({ key, holidays: Array.isArray(data.holidays) ? data.holidays : [], error: '' })
      })
      .catch(caught => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setHolidayResponse({ key, holidays: [], error: caught instanceof Error ? caught.message : 'Could not load public holidays.' })
      })

    return () => controller.abort()
  }, [country, month, retry])

  useEffect(() => {
    if (!pendingFocusDate.current) return
    document.querySelector<HTMLButtonElement>(`[data-calendar-date="${pendingFocusDate.current}"]`)?.focus()
    pendingFocusDate.current = null
  }, [month, selectedDate])

  const requestKey = `${country}:${month.getFullYear()}:${retry}`
  const loading = holidayResponse?.key !== requestKey
  const error = loading ? '' : holidayResponse.error
  const holidays = loading || error
    ? noHolidays
    : (holidayResponse?.holidays || noHolidays).filter(holiday => holiday.holidayTypes?.includes('Public'))

  const holidayMap = useMemo(() => {
    const map = new Map<string, Holiday[]>()
    for (const holiday of holidays) map.set(holiday.date, [...(map.get(holiday.date) || []), holiday])
    return map
  }, [holidays])

  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
  const monthHolidays = holidays.filter(holiday => holiday.date.startsWith(monthKey)).sort((a, b) => a.date.localeCompare(b.date))
  const selectedHolidays = holidayMap.get(selectedDate) || []
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const leadingDays = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
  const selectedCountryName = countries.find(item => item.countryCode === country)?.name || country

  function changeMonth(offset: number) {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    setMonth(nextMonth)
    setSelectedDate(toLocalDateKey(nextMonth))
  }

  function moveSelection(days: number) {
    const [year, monthNumber, day] = selectedDate.split('-').map(Number)
    const nextDate = new Date(year, monthNumber - 1, day + days)
    const nextDateKey = toLocalDateKey(nextDate)
    if (nextDate.getMonth() !== month.getMonth() || nextDate.getFullYear() !== month.getFullYear()) {
      setMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1))
    }
    pendingFocusDate.current = nextDateKey
    setSelectedDate(nextDateKey)
  }

  return (
    <section className="holiday-calendar" aria-labelledby="holiday-calendar-heading">
      <div className="holiday-calendar-header">
        <div>
          <span className="section-kicker">PLAN AROUND DAYS OFF</span>
          <h2 id="holiday-calendar-heading">Holiday calendar</h2>
          <p className="holiday-calendar-intro">See public holidays before you set a due date.</p>
        </div>
        <label className="holiday-country-select">
          <span>Country</span>
          <select aria-label="Holiday calendar country" value={country} onChange={event => setCountry(event.target.value)}>
            {countries.map(item => <option key={item.countryCode} value={item.countryCode}>{item.name}</option>)}
          </select>
        </label>
      </div>

      <div className="holiday-calendar-toolbar">
        <button type="button" className="calendar-nav" aria-label="Previous month" onClick={() => changeMonth(-1)}>‹</button>
        <h3 aria-live="polite">{new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month)}</h3>
        <button type="button" className="calendar-nav" aria-label="Next month" onClick={() => changeMonth(1)}>›</button>
      </div>

      {error && <div className="holiday-error" role="alert"><span>{error}</span><button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
      {loading && <p className="holiday-status" role="status">Loading holidays for {selectedCountryName}…</p>}

      {!error && <div className="holiday-calendar-content" aria-busy={loading}>
        <div className="holiday-month-grid" role="group" aria-label={`${selectedCountryName} public holidays for ${monthKey}`}>
          <div className="holiday-weekdays" aria-hidden="true">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
          <ol className="holiday-days">
            {Array.from({ length: leadingDays }, (_, index) => <li className="calendar-day-empty" aria-hidden="true" key={`empty-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const dateKey = `${monthKey}-${String(index + 1).padStart(2, '0')}`
              const dayHolidays = holidayMap.get(dateKey) || []
              const isSelected = dateKey === selectedDate
              const isToday = dateKey === toLocalDateKey(today)
              const spokenDate = formatDate(dateKey, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
              const holidayNames = dayHolidays.map(holiday => `${holiday.name}${holiday.nationalHoliday ? '' : ', regional holiday'}`).join('; ')

              return <li key={dateKey}>
                <button
                  type="button"
                  className={`calendar-day${dayHolidays.length ? ' has-holiday' : ''}${isSelected ? ' selected-day' : ''}${isToday ? ' today' : ''}`}
                  aria-label={`${spokenDate}${holidayNames ? `: ${holidayNames}` : ''}`}
                  aria-pressed={isSelected}
                  data-calendar-date={dateKey}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedDate(dateKey)}
                  onKeyDown={event => {
                    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
                    if (moves[event.key] !== undefined) {
                      event.preventDefault()
                      moveSelection(moves[event.key])
                    }
                  }}
                >
                  <span className="calendar-day-number">{index + 1}</span>
                  {dayHolidays.length > 0 && <span className="holiday-dot" aria-hidden="true" />}
                  {dayHolidays.map((holiday, holidayIndex) => <span className="calendar-event" key={`${holiday.countryCode}-${holiday.name}-${holidayIndex}`}>{holiday.name}</span>)}
                </button>
              </li>
            })}
          </ol>
        </div>

        <aside className="holiday-agenda" aria-label="Holiday details">
          <div className="holiday-agenda-heading">
            <span className="section-kicker">{selectedDate === toLocalDateKey(today) ? 'TODAY' : 'SELECTED DAY'}</span>
            <h3>{formatDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
          </div>
          {selectedHolidays.length > 0 ? <ul className="selected-holiday-list">{selectedHolidays.map((holiday, index) => <li key={`${holiday.name}-${index}`}>
            <strong>{holiday.name}</strong>
            <span>{holiday.nationalHoliday ? 'Nationwide' : `Regional${holiday.subdivisionCodes?.length ? ` · ${holiday.subdivisionCodes.join(', ')}` : ''}`}</span>
            {holiday.holidayTypes?.length > 0 && <span className="holiday-type-list">{holiday.holidayTypes.join(' · ')}</span>}
          </li>)}</ul> : <p className="holiday-no-selection">{loading ? 'Checking this date…' : 'No public holiday on this date.'}</p>}

          <div className="month-holiday-list">
            <h4>This month <span>{monthHolidays.length}</span></h4>
            {monthHolidays.length > 0 ? <ul>{monthHolidays.map((holiday, index) => <li key={`${holiday.date}-${holiday.name}-${index}`}>
              <button type="button" onClick={() => setSelectedDate(holiday.date)}>
                <time dateTime={holiday.date}>{formatDate(holiday.date, { month: 'short', day: 'numeric' })}</time>
                <span>{holiday.name}</span>
              </button>
            </li>)}</ul> : <p>{loading ? 'Loading…' : 'No holidays this month.'}</p>}
          </div>
          <p className="holiday-source">Holiday data by <a href="https://nagerholidays.com" target="_blank" rel="noreferrer">Nager.Date</a></p>
        </aside>
      </div>}
    </section>
  )
}
