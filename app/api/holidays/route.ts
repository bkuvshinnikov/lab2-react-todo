const API_BASE = 'https://nagerholidays.com/api/v4'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const country = (searchParams.get('country') || '').toUpperCase()
  const year = Number(searchParams.get('year'))

  if (!/^[A-Z]{2}$/.test(country)) {
    return Response.json({ error: 'Choose a valid two-letter country code.' }, { status: 400 })
  }

  if (!Number.isInteger(year) || year < 1900 || year > 2200) {
    return Response.json({ error: 'Choose a valid calendar year.' }, { status: 400 })
  }

  try {
    const response = await fetch(`${API_BASE}/Holidays/${country}/${year}`, {
      next: { revalidate: 60 * 60 * 24 },
      signal: AbortSignal.timeout(8000),
    })

    if (response.status === 204) {
      return Response.json({ holidays: [] })
    }

    if (!response.ok) {
      return Response.json({ error: 'The holiday calendar is temporarily unavailable.' }, { status: 502 })
    }

    const holidays: unknown = await response.json()
    if (!Array.isArray(holidays)) {
      return Response.json({ error: 'The holiday service returned an unexpected response.' }, { status: 502 })
    }

    return Response.json({ holidays })
  } catch {
    return Response.json({ error: 'Could not reach the holiday service. Please try again.' }, { status: 503 })
  }
}
