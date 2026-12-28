const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

function loadPreferences() {
  const values = new Map()
  const events = []
  const window = {
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: key => values.delete(key),
    },
    dispatchEvent: event => events.push(event.type),
  }
  const source = ts.transpileModule(readFileSync(resolve(__dirname, '..', 'lib/browser-preferences.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const context = vm.createContext({ exports: {}, window, Event })
  vm.runInContext(source, context)
  return { api: context.exports, values, events }
}

test('preference values are not read or written before opt-in', () => {
  const { api, values } = loadPreferences()
  api.setBrowserPreference('theme', 'dark')
  assert.equal(api.getBrowserPreference('theme'), null)
  assert.equal(values.has('theme'), false)
})

test('preference opt-in persists theme and opt-out clears saved browser preferences', () => {
  const { api, values, events } = loadPreferences()
  api.saveBrowserConsent(true)
  api.setBrowserPreference('theme', 'dark')
  api.setBrowserPreference('holiday-country', 'LV')
  assert.equal(api.getBrowserPreference('theme'), 'dark')
  assert.equal(api.getBrowserPreference('holiday-country'), 'LV')
  api.saveBrowserConsent(false)
  assert.equal(api.getBrowserPreference('theme'), null)
  assert.equal(api.getBrowserPreference('holiday-country'), null)
  assert.equal(values.has('theme'), false)
  assert.equal(events.length, 2)
})
