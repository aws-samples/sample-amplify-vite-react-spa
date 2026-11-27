// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { useMemo, useState } from 'react'
import { useLoaderData } from 'react-router-dom'
import { MovementBoard } from '../components/MovementBoard'
import { RatesTable } from '../components/RatesTable'
import { formatDate } from '../domain/format'
import type { DashboardData } from '../services/frankfurter'

export function DashboardPage() {
  const { baseCurrency, summaries, latestDate } =
    useLoaderData<DashboardData>()
  const [query, setQuery] = useState('')

  const filteredSummaries = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return search
      ? summaries.filter(
          ({ code, name }) =>
            code.toLocaleLowerCase().includes(search) ||
            name.toLocaleLowerCase().includes(search),
        )
      : summaries
  }, [query, summaries])

  return (
    <main>
      <header className="page-header page-shell">
        <div>
          <p className="context-label">Currency reference board</p>
          <h1>What one US dollar buys</h1>
          <p className="page-header__intro">
            Latest blended reference rates for {summaries.length} currencies,
            with movement since each currency&apos;s previous publication.
          </p>
        </div>
        <dl className="publication-date">
          <dt>Latest observation</dt>
          <dd>
            <time dateTime={latestDate}>{formatDate(latestDate)}</time>
          </dd>
        </dl>
      </header>

      <div className="page-shell">
        <MovementBoard summaries={summaries} />
        <section className="rates-section" aria-labelledby="rates-heading">
          <div className="section-heading rates-section__heading">
            <div>
              <h2 id="rates-heading">All currencies</h2>
              <p>Select a currency to see its rates from the last 30 days.</p>
            </div>
            <div className="search-field">
              <label htmlFor="currency-search">Search currencies</label>
              <input
                autoComplete="off"
                id="currency-search"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name or code"
                type="search"
                value={query}
              />
            </div>
          </div>

          {filteredSummaries.length ? (
            <RatesTable baseCurrency={baseCurrency} summaries={filteredSummaries} />
          ) : (
            <div className="empty-state" role="status">
              <h3>No currencies found</h3>
              <p>Try a currency name or a three-letter code.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
