/* eslint-env mocha */
'use strict'

const assert = require('assert')
const CCI = require('../lib/cci')

const candles = [
  { high: 24.20, low: 23.85, close: 23.89 },
  { high: 24.07, low: 23.72, close: 23.95 },
  { high: 24.04, low: 23.64, close: 23.67 },
  { high: 23.87, low: 23.37, close: 23.78 },
  { high: 23.67, low: 23.46, close: 23.50 }
]

describe('CCI', () => {
  it('returns undefined before seed period', () => {
    const cci = new CCI([5])
    cci.add(candles[0])
    assert.strictEqual(cci.v(), undefined)
  })

  it('calculates CCI once seed period is reached', () => {
    const cci = new CCI([5])
    candles.forEach((c) => cci.add(c))
    const v = cci.v()
    assert.ok(typeof v === 'number' && isFinite(v))
  })

  it('updates the latest candle', () => {
    const cci = new CCI([5])
    candles.forEach((c) => cci.add(c))
    const before = cci.v()
    cci.update({ high: 25.00, low: 24.50, close: 24.80 })
    assert.notStrictEqual(cci.v(), before)
  })

  it('resets properly', () => {
    const cci = new CCI([5])
    candles.forEach((c) => cci.add(c))
    cci.reset()
    assert.strictEqual(cci.v(), undefined)
  })

  it('handles flat market without error', () => {
    const cci = new CCI([3])
    const flat = { high: 100, low: 100, close: 100 }
    cci.add(flat)
    cci.add(flat)
    cci.add(flat)
    assert.strictEqual(cci.v(), 0)
  })
})
