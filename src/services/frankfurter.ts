// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import {
  buildHistory,
  buildRateSummaries,
  isCurrencyCode,
  parseCurrencies,
  parseCurrency,
  parseRates,
  type CurrencyRecord,
  type HistoryEntry,
  type RateSummary,
} from '../domain/rates'

const apiRoot = 'https://api.frankfurter.dev/v2'
const baseCurrency = 'USD'

export class FrankfurterError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'FrankfurterError'
    this.status = status
  }
}

function daysAgoIso(days: number): string {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

async function fetchJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${apiRoot}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new FrankfurterError(
      `Frankfurter returned HTTP ${response.status}.`,
      response.status,
    )
  }

  return response.json() as Promise<unknown>
}

export interface DashboardData {
  baseCurrency: string
  summaries: RateSummary[]
  latestDate: string
}

export async function loadDashboardData(
  signal: AbortSignal,
): Promise<DashboardData> {
  const params = new URLSearchParams({
    base: baseCurrency.toLowerCase(),
    from: daysAgoIso(14),
  })

  const [currencyPayload, ratePayload] = await Promise.all([
    fetchJson('/currencies', signal),
    fetchJson(`/rates?${params.toString()}`, signal),
  ])

  const summaries = buildRateSummaries(
    parseCurrencies(currencyPayload),
    parseRates(ratePayload),
  )

  if (summaries.length === 0) {
    throw new FrankfurterError('No current currency rates were available.')
  }

  const latestDate = summaries.reduce(
    (latest, summary) =>
      summary.latestDate > latest ? summary.latestDate : latest,
    summaries[0].latestDate,
  )

  return { baseCurrency, summaries, latestDate }
}

export interface CurrencyHistoryData {
  baseCurrency: string
  currency: CurrencyRecord
  history: HistoryEntry[]
}

export async function loadCurrencyHistory(
  rawCode: string,
  signal: AbortSignal,
): Promise<CurrencyHistoryData> {
  const code = rawCode.toUpperCase()
  if (!isCurrencyCode(code) || code === baseCurrency) {
    throw new FrankfurterError('Currency not found.', 404)
  }

  const params = new URLSearchParams({
    base: baseCurrency.toLowerCase(),
    quotes: code.toLowerCase(),
    from: daysAgoIso(30),
  })

  const [currencyPayload, ratePayload] = await Promise.all([
    fetchJson(`/currency/${encodeURIComponent(code.toLowerCase())}`, signal),
    fetchJson(`/rates?${params.toString()}`, signal),
  ])

  const currency = parseCurrency(currencyPayload)
  if (!currency || currency.type !== 'currency') {
    throw new FrankfurterError('Currency not found.', 404)
  }

  return {
    baseCurrency,
    currency,
    history: buildHistory(parseRates(ratePayload)).slice(0, 30),
  }
}
