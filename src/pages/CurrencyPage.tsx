// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { Link, useLoaderData } from 'react-router-dom'
import { RateChange } from '../components/RatesTable'
import { formatDate, formatRate } from '../domain/format'
import type { CurrencyHistoryData } from '../services/frankfurter'

export function CurrencyPage() {
  const { baseCurrency, currency, history } =
    useLoaderData<CurrencyHistoryData>()
  const latest = history[0]

  return (
    <main className="page-shell detail-page">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> All currencies
      </Link>

      <header className="detail-header">
        <div>
          <p className="context-label">30-day reference history</p>
          <h1>
            {baseCurrency} <span aria-hidden="true">→</span> {currency.isoCode}
          </h1>
          <p className="detail-header__name">{currency.name}</p>
        </div>
        <div className="latest-rate">
          <span>Latest published rate</span>
          <strong>
            1 {baseCurrency} = {formatRate(latest.rate)} {currency.isoCode}
          </strong>
          <time dateTime={latest.date}>{formatDate(latest.date)}</time>
        </div>
      </header>

      <section className="history-section" aria-labelledby="history-heading">
        <div className="section-heading">
          <div>
            <h2 id="history-heading">Published rates</h2>
            <p>Latest 30 published daily observations.</p>
          </div>
        </div>
        <div className="rates-table-wrap">
          <table className="rates-table history-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">1 {baseCurrency} equals</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry.date}>
                  <th scope="row" data-label="Date">
                    <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                  </th>
                  <td data-label={`1 ${baseCurrency} equals`}>
                    <strong>
                      {formatRate(entry.rate)} {currency.isoCode}
                    </strong>
                  </td>
                  <td data-label="Change">
                    <RateChange value={entry.changePercent} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
