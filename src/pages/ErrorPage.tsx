// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'

export function ErrorPage() {
  const error = useRouteError()
  const routeError = isRouteErrorResponse(error) ? error : null
  const notFound = routeError?.status === 404
  const missingCurrency = notFound && routeError.data === 'Currency not found.'

  const heading = missingCurrency
    ? 'Currency not found'
    : notFound
      ? 'Page not found'
      : 'Rates could not be loaded'

  const message = missingCurrency
    ? 'This currency is not available in the reference-rate feed.'
    : notFound
      ? 'The page you requested does not exist.'
      : 'Check your connection and try loading the page again.'

  return (
    <main className="error-page page-shell">
      <p className="context-label">Currency reference board</p>
      <h1>{heading}</h1>
      <p>{message}</p>
      <div className="error-page__actions">
        {notFound ? (
          <Link className="button" to="/">
            View all currencies
          </Link>
        ) : (
          <button
            className="button"
            onClick={() => window.location.reload()}
            type="button"
          >
            Try again
          </button>
        )}
      </div>
    </main>
  )
}
