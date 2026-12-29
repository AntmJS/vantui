// Run from the repository root with node packages/vantui/tests/sticky.cjs
const assert = require('node:assert/strict')
require('ts-node').register({
  transpileOnly: true,
  skipProject: true,
  compilerOptions: { module: 'commonjs' },
})
const { layout, wrapStyle, containerStyle } = require('../src/sticky/wxs.ts')

const root = (top) => ({ top, height: 40 })
const flow = { fixed: false, height: 0, transform: 0 }
const pinned = { fixed: true, height: 40, transform: 0 }

// 800px viewport and a 24px gap. The footer occupies [736, 776].
const edge = 800 - 24
assert.deepEqual(layout(root(735), edge, true), flow)
assert.deepEqual(layout(root(736), edge, true), pinned)
assert.deepEqual(layout(root(780), edge, true), pinned)
assert.deepEqual(layout(root(800), 800, true), pinned)
assert.deepEqual(layout(root(24), 24, false), pinned)
assert.deepEqual(layout(root(25), 24, false), flow)

// Stop at the container's near edge in either direction.
const entering = { top: 820, height: 160 }
assert.deepEqual(layout(root(940), edge, true, entering), {
  ...flow,
  transform: -120,
})
assert.deepEqual(
  layout(root(856), edge, true, { top: 736, height: 160 }),
  pinned,
)
assert.deepEqual(layout(root(-144), 0, false, { top: -190, height: 196 }), {
  ...flow,
  transform: 110,
})
assert.deepEqual(layout(root(850), edge, true, { top: 850, height: 20 }), flow)

const props = { ...pinned, offsetTop: 6, offsetBottom: 24 }
assert.equal(containerStyle(pinned), 'height:40px')
assert.equal(wrapStyle(props), 'top:6px')
assert.equal(wrapStyle({ ...props, position: 'bottom' }), 'bottom:24px')
assert.equal(wrapStyle({ ...props, ...flow, position: 'bottom' }), '')
assert.equal(containerStyle(flow), '')
