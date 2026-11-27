// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { describe, expect, it } from 'vitest'
import {
  buildHistory,
  buildRateSummaries,
  calculateChange,
  getTopMovers,
  parseCurrencies,
  parseRates,
} from './rates'

const currencies = parseCurrencies([
  {
    iso_code: 'EUR',
    name: 'Euro',
    symbol: '€',
    type: 'currency',
  },
  {
    iso_code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    type: 'currency',
  },
  {
    iso_code: 'BTC',
    name: 'Bitcoin',
    symbol: '₿',
    type: 'crypto',
  },
])

const rates = parseRates([
  { date: '2026-11-20', base: 'USD', quote: 'EUR', rate: 0.9 },
  { date: '2026-11-21', base: 'USD', quote: 'EUR', rate: 0.99 },
  { date: '2026-11-20', base: 'USD', quote: 'GBP', rate: 0.8 },
  { date: '2026-11-21', base: 'USD', quote: 'GBP', rate: 0.72 },
  { date: '2026-11-21', base: 'USD', quote: 'BTC', rate: 0.00001 },
])

describe('rate domain', () => {
  it('calculates percentage change', () => {
    expect(calculateChange(110, 100)).toBe(10)
  })

  it('builds fiat summaries and excludes crypto assets', () => {
    const summaries = buildRateSummaries(currencies, rates)

    expect(summaries).toHaveLength(2)
    expect(summaries.map((summary) => summary.code)).toEqual(['EUR', 'GBP'])
    expect(summaries[0]).toMatchObject({
      latestRate: 0.99,
      previousRate: 0.9,
      latestDate: '2026-11-21',
    })
    expect(summaries[0].changePercent).toBeCloseTo(10)
  })

  it('identifies the largest gain and drop', () => {
    const movers = getTopMovers(buildRateSummaries(currencies, rates))

    expect(movers.gains[0].code).toBe('EUR')
    expect(movers.drops[0].code).toBe('GBP')
  })

  it('builds descending history with daily changes', () => {
    const history = buildHistory(rates.filter((rate) => rate.quote === 'EUR'))

    expect(history[0]).toMatchObject({
      date: '2026-11-21',
    })
    expect(history[0].changePercent).toBeCloseTo(10)
    expect(history[1].changePercent).toBeNull()
  })

  it('rejects responses without usable records', () => {
    expect(() => parseRates([{ rate: 'invalid' }])).toThrow()
    expect(() => parseCurrencies({})).toThrow()
  })
})
