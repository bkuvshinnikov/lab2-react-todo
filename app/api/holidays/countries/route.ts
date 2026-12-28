const API_BASE = 'https://nagerholidays.com/api/v4'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const response = await fetch(`${API_BASE}/Countries/Available`, {
      next: { revalidate: 60 * 60 * 24 * 7 },
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return Response.json({ error: 'The country list is temporarily unavailable.' }, { status: 502 })
    }

    const countries: unknown = await response.json()
    if (!Array.isArray(countries)) {
      return Response.json({ error: 'The holiday service returned an unexpected country list.' }, { status: 502 })
    }

    return Response.json({ countries })
  } catch {
    return Response.json({ error: 'Could not reach the holiday service. Please try again.' }, { status: 503 })
  }
}
