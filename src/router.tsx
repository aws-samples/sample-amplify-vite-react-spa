// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import {
  createBrowserRouter,
  type LoaderFunctionArgs,
} from 'react-router-dom'
import App from './App'
import { CurrencyPage } from './pages/CurrencyPage'
import { DashboardPage } from './pages/DashboardPage'
import { ErrorPage } from './pages/ErrorPage'
import {
  FrankfurterError,
  loadCurrencyHistory,
  loadDashboardData,
} from './services/frankfurter'

async function currencyLoader({ params, request }: LoaderFunctionArgs) {
  try {
    return await loadCurrencyHistory(params.code ?? '', request.signal)
  } catch (error) {
    if (error instanceof FrankfurterError && error.status === 404) {
      throw new Response('Currency not found.', { status: 404 })
    }
    throw error
  }
}

const loadingElement = (
  <main className="loading-page page-shell" aria-busy="true" aria-live="polite">
    <p>Loading reference rates…</p>
  </main>
)

export const router = createBrowserRouter([
  {
    element: <App />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: loadingElement,
    children: [
      {
        index: true,
        loader: ({ request }) => loadDashboardData(request.signal),
        element: <DashboardPage />,
      },
      {
        path: 'currency/:code',
        loader: currencyLoader,
        element: <CurrencyPage />,
      },
      {
        path: '*',
        loader: () => {
          throw new Response('Page not found.', { status: 404 })
        },
      },
    ],
  },
])
