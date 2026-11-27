// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

export interface CurrencyRecord {
  isoCode: string
  name: string
  symbol: string
  type: string
}

export interface RateRecord {
  date: string
  base: string
  quote: string
  rate: number
}

export interface RateSummary {
  code: string
  name: string
  symbol: string
  latestRate: number
  previousRate: number | null
  changePercent: number | null
  latestDate: string
  previousDate: string | null
}

export interface HistoryEntry extends RateRecord {
  changePercent: number | null
}

const currencyCodePattern = /^[A-Z]{3}$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function isCurrencyCode(value: string): boolean {
  return currencyCodePattern.test(value)
}

export function parseCurrency(value: unknown): CurrencyRecord | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const candidate = value as Record<string, unknown>
  const isoCode = candidate.iso_code
  const name = candidate.name
  const symbol = candidate.symbol
  const type = candidate.type

  if (
    typeof isoCode !== 'string' ||
    !isCurrencyCode(isoCode.toUpperCase()) ||
    typeof name !== 'string' ||
    typeof symbol !== 'string' ||
    typeof type !== 'string'
  ) {
    return null
  }

  return {
    isoCode: isoCode.toUpperCase(),
    name,
    symbol,
    type,
  }
}

export function parseCurrencies(value: unknown): CurrencyRecord[] {
  if (!Array.isArray(value)) {
    throw new Error('The currency response was not an array.')
  }

  const currencies = value
    .map(parseCurrency)
    .filter((currency): currency is CurrencyRecord => currency !== null)

  if (currencies.length === 0) {
    throw new Error('The currency response contained no usable records.')
  }

  return currencies
}

function parseRate(value: unknown): RateRecord | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const candidate = value as Record<string, unknown>
  const date = candidate.date
  const base = candidate.base
  const quote = candidate.quote
  const rate = candidate.rate

  if (
    typeof date !== 'string' ||
    !datePattern.test(date) ||
    typeof base !== 'string' ||
    !isCurrencyCode(base.toUpperCase()) ||
    typeof quote !== 'string' ||
    !isCurrencyCode(quote.toUpperCase()) ||
    typeof rate !== 'number' ||
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    return null
  }

  return {
    date,
    base: base.toUpperCase(),
    quote: quote.toUpperCase(),
    rate,
  }
}

export function parseRates(value: unknown): RateRecord[] {
  if (!Array.isArray(value)) {
    throw new Error('The rates response was not an array.')
  }

  const rates = value
    .map(parseRate)
    .filter((rate): rate is RateRecord => rate !== null)

  if (rates.length === 0) {
    throw new Error('The rates response contained no usable records.')
  }

  return rates
}

export function calculateChange(
  current: number,
  previous: number,
): number {
  return ((current - previous) / previous) * 100
}

export function buildRateSummaries(
  currencies: CurrencyRecord[],
  rates: RateRecord[],
): RateSummary[] {
  const fiatCurrencies = new Map(
    currencies
      .filter((currency) => currency.type === 'currency')
      .map((currency) => [currency.isoCode, currency]),
  )

  const ratesByQuote = new Map<string, RateRecord[]>()
  for (const rate of rates) {
    if (!fiatCurrencies.has(rate.quote)) {
      continue
    }

    const quoteRates = ratesByQuote.get(rate.quote) ?? []
    quoteRates.push(rate)
    ratesByQuote.set(rate.quote, quoteRates)
  }

  const summaries: RateSummary[] = []
  for (const [code, quoteRates] of ratesByQuote) {
    const currency = fiatCurrencies.get(code)
    if (!currency) {
      continue
    }

    const orderedRates = [...quoteRates].sort((a, b) =>
      b.date.localeCompare(a.date),
    )
    const latest = orderedRates[0]
    const previous = orderedRates.find((rate) => rate.date !== latest.date)

    summaries.push({
      code,
      name: currency.name,
      symbol: currency.symbol,
      latestRate: latest.rate,
      previousRate: previous?.rate ?? null,
      changePercent: previous
        ? calculateChange(latest.rate, previous.rate)
        : null,
      latestDate: latest.date,
      previousDate: previous?.date ?? null,
    })
  }

  return summaries.sort((a, b) => a.code.localeCompare(b.code))
}

export function buildHistory(rates: RateRecord[]): HistoryEntry[] {
  const orderedRates = [...rates].sort((a, b) =>
    a.date.localeCompare(b.date),
  )

  return orderedRates
    .map((rate, index) => ({
      ...rate,
      changePercent:
        index === 0
          ? null
          : calculateChange(rate.rate, orderedRates[index - 1].rate),
    }))
    .reverse()
}

export function getTopMovers(summaries: RateSummary[], limit = 4) {
  const comparable = summaries.filter(
    (summary): summary is RateSummary & { changePercent: number } =>
      summary.changePercent !== null,
  )

  const gains = comparable
    .filter((summary) => summary.changePercent > 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, limit)

  const drops = comparable
    .filter((summary) => summary.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, limit)

  return { gains, drops }
}
