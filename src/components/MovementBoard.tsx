// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import { Link } from 'react-router-dom'
import { formatPercent } from '../domain/format'
import { getTopMovers, type RateSummary } from '../domain/rates'

interface MovementBoardProps {
  summaries: RateSummary[]
}

export function MovementBoard({ summaries }: MovementBoardProps) {
  const { drops, gains } = getTopMovers(summaries)

  return (
    <section className="movement-board" aria-labelledby="movement-heading">
      <div className="section-heading section-heading--inverse">
        <div>
          <h2 id="movement-heading">Largest movements</h2>
          <p>Compared with each currency&apos;s previous published rate.</p>
        </div>
      </div>
      <div className="movement-board__grid">
        <MoverList direction="drop" heading="Largest drops" items={drops} />
        <MoverList direction="gain" heading="Largest gains" items={gains} />
      </div>
    </section>
  )
}

interface MoverListProps {
  direction: 'drop' | 'gain'
  heading: string
  items: Array<RateSummary & { changePercent: number }>
}

function MoverList({ direction, heading, items }: MoverListProps) {
  return (
    <div className={`mover-list mover-list--${direction}`}>
      <h3>{heading}</h3>
      <ol>
        {items.map((item) => (
          <li key={item.code}>
            <Link to={`/currency/${item.code}`}>
              <span className="mover-list__identity">
                <strong>{item.code}</strong>
                <span>{item.name}</span>
              </span>
              <span className="mover-list__value">
                {formatPercent(item.changePercent)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
