// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import '@testing-library/jest-dom/vitest'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RateChange } from './RatesTable'

describe('RateChange', () => {
  it('presents changes that round to zero as neutral', () => {
    const { container } = render(<RateChange value={-0.004} />)

    expect(container).toHaveTextContent('No change')
    expect(container).toHaveTextContent('0.00%')
    expect(container).not.toHaveTextContent('-0.00%')
  })
})
