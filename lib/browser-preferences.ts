export const BROWSER_CONSENT_KEY = 'task-manager-storage-consent'
export const PREFERENCES_CHANGED_EVENT = 'task-manager-preferences-changed'

type BrowserConsent = {
  version: 1
  preferences: boolean
  updatedAt: string
}

function readConsent(): BrowserConsent | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(BROWSER_CONSENT_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return null
    const consent = value as Partial<BrowserConsent>
    return consent.version === 1 && typeof consent.preferences === 'boolean' ? consent as BrowserConsent : null
  } catch {
    return null
  }
}

export function hasPreferenceStorageConsent() {
  return readConsent()?.preferences === true
}

export function getBrowserPreference(key: string) {
  if (!hasPreferenceStorageConsent() || typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function setBrowserPreference(key: string, value: string) {
  if (!hasPreferenceStorageConsent() || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // The feature remains usable when browser storage is unavailable.
  }
}

export function saveBrowserConsent(preferences: boolean) {
  if (typeof window === 'undefined') return
  const consent: BrowserConsent = { version: 1, preferences, updatedAt: new Date().toISOString() }
  try {
    window.localStorage.setItem(BROWSER_CONSENT_KEY, JSON.stringify(consent))
    if (!preferences) {
      window.localStorage.removeItem('theme')
      window.localStorage.removeItem('holiday-country')
    }
  } catch {
    // The consent panel remains available for the current page view.
  }
  window.dispatchEvent(new Event(PREFERENCES_CHANGED_EVENT))
}
