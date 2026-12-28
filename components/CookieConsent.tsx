'use client'

import { useEffect, useState } from 'react'
import { BROWSER_CONSENT_KEY, saveBrowserConsent } from '@/lib/browser-preferences'

type Consent = { version: 1; preferences: boolean; updatedAt: string }

function readConsent(): Consent | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(BROWSER_CONSENT_KEY) || 'null')
    if (typeof value !== 'object' || value === null) return null
    const consent = value as Partial<Consent>
    return consent.version === 1 && typeof consent.preferences === 'boolean' ? consent as Consent : null
  } catch {
    return null
  }
}

export default function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(null)
  const [ready, setReady] = useState(false)
  const [managing, setManaging] = useState(false)
  const [preferences, setPreferences] = useState(false)

  useEffect(() => {
    const saved = readConsent()
    /* eslint-disable react-hooks/set-state-in-effect */
    setConsent(saved)
    setPreferences(saved?.preferences ?? false)
    setReady(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  function save(value: boolean) {
    saveBrowserConsent(value)
    const next = readConsent()
    setConsent(next)
    setPreferences(value)
    setManaging(false)
  }

  if (!ready) return null

  return (
    <aside className="privacy-consent" aria-label="Cookie and browser storage preferences">
      {consent ? (
        <button className="privacy-settings-trigger" type="button" onClick={() => setManaging(current => !current)} aria-expanded={managing}>
          Cookie settings
        </button>
      ) : null}
      {(!consent || managing) && (
        <section className="privacy-consent-panel" aria-labelledby="privacy-consent-title">
          <div className="privacy-consent-copy">
            <h2 id="privacy-consent-title">Cookie and storage settings</h2>
            <p>This app uses a necessary session cookie to keep you signed in. It does not use advertising or analytics cookies. Theme and holiday-country choices can be saved in this browser if you allow preference storage.</p>
          </div>
          {managing && (
            <div className="privacy-preferences">
              <p><strong>Necessary session cookie</strong><span>Always active. Required for sign-in and protected task data.</span></p>
              <label className="privacy-toggle">
                <input type="checkbox" checked={preferences} onChange={event => setPreferences(event.target.checked)} />
                <span><strong>Preference storage</strong><small>Remember your theme and holiday-country selection in local storage.</small></span>
              </label>
            </div>
          )}
          <div className="privacy-consent-actions">
            {consent ? (
              <button type="button" className="privacy-secondary" onClick={() => save(false)}>Only necessary</button>
            ) : (
              <button type="button" className="privacy-secondary" onClick={() => save(false)}>Only necessary</button>
            )}
            {managing ? (
              <button type="button" onClick={() => save(preferences)}>Save settings</button>
            ) : (
              <>
                <button type="button" className="privacy-secondary" onClick={() => setManaging(true)}>Manage settings</button>
                <button type="button" onClick={() => save(true)}>Allow preference storage</button>
              </>
            )}
          </div>
        </section>
      )}
    </aside>
  )
}
