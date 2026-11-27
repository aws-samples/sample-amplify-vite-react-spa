// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { Outlet } from 'react-router-dom'

function App() {
  return (
    <>
      <Outlet />
      <footer className="page-footer">
        <p>
          Reference rates are provided by{' '}
          <a href="https://frankfurter.dev/" rel="noreferrer" target="_blank">
            Frankfurter
          </a>
          . They are not live market quotes.
        </p>
      </footer>
    </>
  )
}

export default App
