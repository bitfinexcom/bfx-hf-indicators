'use strict'

const Indicator = require('./indicator')

class CCI extends Indicator {
  constructor (args = []) {
    const [period] = args

    super({
      args,
      id: CCI.id,
      name: `CCI(${period})`,
      seedPeriod: period,
      dataType: 'candle',
      dataKey: '*'
    })

    this._p = period
    this._buffer = []
  }

  static unserialize (args = []) {
    return new CCI(args)
  }

  reset () {
    super.reset()
    this._buffer = []
  }

  _tp (candle) {
    return (candle.high + candle.low + candle.close) / 3
  }

  _calc () {
    const tps = this._buffer.map((c) => this._tp(c))
    const sma = tps.reduce((s, v) => s + v, 0) / this._p
    const meanDev = tps.reduce((s, v) => s + Math.abs(v - sma), 0) / this._p

    if (meanDev === 0) return 0

    return (tps[tps.length - 1] - sma) / (0.015 * meanDev)
  }

  update (candle) {
    if (this._buffer.length === 0) {
      this._buffer.push(candle)
    } else {
      this._buffer[this._buffer.length - 1] = candle
    }

    if (this._buffer.length === this._p) {
      super.update(this._calc())
    }

    return this.v()
  }

  add (candle) {
    this._buffer.push(candle)

    if (this._buffer.length > this._p) {
      this._buffer.splice(0, 1)
    } else if (this._buffer.length < this._p) {
      return this.v()
    }

    return super.add(this._calc())
  }
}

CCI.id = 'cci'
CCI.label = 'CCI'
CCI.humanLabel = 'Commodity Channel Index'
CCI.ui = {
  position: 'external',
  type: 'line'
}

CCI.args = [
  {
    label: 'Period',
    default: 20
  }
]

module.exports = CCI
