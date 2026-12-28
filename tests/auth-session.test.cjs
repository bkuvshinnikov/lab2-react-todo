const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const { createHash } = require('node:crypto')
const { ObjectId } = require('mongodb')

function loadAuth(collection) {
  const source = ts.transpileModule(readFileSync(resolve(__dirname, '..', 'lib/auth.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const context = vm.createContext({
    exports: {},
    require(name) {
      if (name === 'server-only') return {}
      if (name === '@/lib/mongodb') return { getDatabase: async () => ({ collection: () => collection }) }
      if (name === 'next/headers') return { cookies: async () => ({ get: () => undefined }) }
      return require(name)
    },
  })
  vm.runInContext(source, context)
  return context.exports
}

test('session documents store only a token hash and use a database-generated id', async () => {
  let inserted
  const collection = {
    async createIndex() {},
    async insertOne(document) { inserted = document },
  }
  const auth = loadAuth(collection)
  const userId = new ObjectId()
  const { token, expiresAt } = await auth.createSession(userId)

  assert.equal(inserted._id, undefined)
  assert.equal(inserted.userId, userId)
  assert.equal(inserted.tokenHash, createHash('sha256').update(token).digest('hex'))
  assert.equal(Object.values(inserted).includes(token), false)
  assert.equal(expiresAt.getTime() - inserted.createdAt.getTime(), 7 * 24 * 60 * 60 * 1000)
})
