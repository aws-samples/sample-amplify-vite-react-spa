// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { Link } from 'react-router-dom'
import { formatDate, formatPercent, formatRate } from '../domain/format'
import type { RateSummary } from '../domain/rates'

interface RatesTableProps {
  baseCurrency: string
  summaries: RateSummary[]
}

export function RatesTable({ baseCurrency, summaries }: RatesTableProps) {
  return (
    <div className="rates-table-wrap">
      <table className="rates-table">
        <thead>
          <tr>
            <th scope="col">Currency</th>
            <th scope="col">1 {baseCurrency} equals</th>
            <th scope="col">Previous rate</th>
            <th scope="col">Change</th>
            <th scope="col">Published</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => (
            <tr key={summary.code}>
              <th scope="row" data-label="Currency">
                <Link className="currency-link" to={`/currency/${summary.code}`}>
                  <span className="currency-link__code">{summary.code}</span>
                  <span className="currency-link__name">{summary.name}</span>
                </Link>
              </th>
              <td data-label={`1 ${baseCurrency} equals`}>
                <strong>{formatRate(summary.latestRate)}</strong>
              </td>
              <td data-label="Previous rate">
                {summary.previousRate === null
                  ? 'Not available'
                  : formatRate(summary.previousRate)}
              </td>
              <td data-label="Change">
                <RateChange value={summary.changePercent} />
              </td>
              <td data-label="Published">
                <time dateTime={summary.latestDate}>
                  {formatDate(summary.latestDate)}
                </time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface RateChangeProps {
  value: number | null
}

export function RateChange({ value }: RateChangeProps) {
  if (value === null) {
    return <span className="rate-change neutral">Not available</span>
  }

  const displayed = Number(value.toFixed(2))
  const direction = displayed > 0 ? 'gain' : displayed < 0 ? 'drop' : 'neutral'
  const symbol = displayed > 0 ? '↑' : displayed < 0 ? '↓' : '•'
  const label =
    displayed > 0 ? 'Increase' : displayed < 0 ? 'Decrease' : 'No change'

  return (
    <span className={`rate-change ${direction}`}>
      <span aria-hidden="true">{symbol}</span>{' '}
      <span className="sr-only">{label}: </span>
      {formatPercent(displayed)}
    </span>
  )
}
