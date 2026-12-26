// From the repo root: node packages/vantui/scripts/check-form-rules.cjs
const assert = require('node:assert').strict

require('ts-node').register({
  transpileOnly: true,
  skipProject: true,
  compilerOptions: { module: 'commonjs', target: 'es2017' },
})
const FormStore = require('../src/form/core/formstore').default

function setup(value, rules) {
  const form = new FormStore(() => {}, {}).getForm()
  form.registerValidateFields('code', { changeValue() {} }, { value, rules })
  return form
}

function errors(form) {
  return new Promise((resolve) => form.validateFields(resolve))
}

async function checkCallbacks() {
  const calls = []
  const form = setup(0, [
    {
      rule(value, done) {
        calls.push(['sync', value])
        done(value === 0 ? 'invalid' : '')
      },
    },
    {
      rule: async (value) => {
        calls.push(['async', value])
      },
    },
  ])

  assert.deepEqual(await errors(form), ['invalid'])
  assert.deepEqual(calls, [['sync', 0]])
  form.setFieldsValue('code', 1)
  assert.deepEqual(await errors(form), [])
  assert.deepEqual(calls, [
    ['sync', 0],
    ['sync', 1],
    ['async', 1],
  ])
}

async function checkPatterns() {
  const shared = /^ok$/gi
  const rules = { rule: shared, message: 'invalid' }
  const form = setup('OK', rules)
  form.registerValidateFields(
    'copy',
    { changeValue() {} },
    { value: 'ok', rules },
  )
  assert.deepEqual(await errors(form), [])
  assert.deepEqual(await errors(form), [])
  assert.equal(shared.lastIndex, 0)
}

async function checkSticky() {
  const sticky = /a/y
  sticky.lastIndex = 1
  const other = setup('ba', { rule: sticky, message: 'invalid' })
  assert.deepEqual(await errors(other), ['invalid'])
  other.setFieldsValue('code', 'ab')
  assert.deepEqual(await errors(other), [])
  assert.equal(sticky.lastIndex, 1)
}

for (const check of [checkCallbacks, checkPatterns, checkSticky]) {
  check().catch((error) => {
    console.error(check.name, error)
    process.exitCode = 1
  })
}
