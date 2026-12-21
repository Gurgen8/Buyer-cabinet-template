import { computeTotals, formatRub, positions } from '../domain/money'
import { PAYMENT_META } from '../domain/statuses'
import type { OrderView } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'

export function PaymentBadge({ view }: { view: OrderView }) {
  const meta = PAYMENT_META[view.payment]
  return (
    <span className={`badge badge-${meta.tone}`}>
      <span className="badge-dot" />
      {meta.label}
    </span>
  )
}

export function SummaryCard({ view }: { view: OrderView }) {
  const t = computeTotals(view.items)
  const meta = PAYMENT_META[view.payment]
  const complete = t.unpricedCount === 0
  const nothingPriced = t.pricedCount === 0

  return (
    <section className="card summary" aria-labelledby="summary-title">
      <h2 id="summary-title" className="summary-title">
        {complete ? 'Итого к оплате' : 'Итог по подобранным'}
      </h2>

      {nothingPriced ? (
        <p className="summary-empty">Сумма появится после подбора товаров</p>
      ) : (
        <p className="summary-total">{formatRub(t.pricedKopecks)}</p>
      )}

      <div className="progress" aria-label={`Подобрано ${t.pricedCount} из ${t.totalCount}`}>
        <div className="progress-bar" style={{ width: `${(t.pricedCount / t.totalCount) * 100}%` }} />
      </div>
      <p className="small muted">
        Подобрано {t.pricedCount} из {positions(t.totalCount)}
      </p>

      {!complete && !nothingPriced && (
        <p className="summary-note">
          <strong>Итог может вырасти.</strong> {positions(t.unpricedCount)} ещё в подборе и в сумму не включены.{' '}
          {view.invoiceAvailable
            ? 'Их стоимость сообщим отдельно — уже выставленный счёт не изменится.'
            : 'Окончательную сумму увидите в счёте.'}
        </p>
      )}

      <dl className="summary-meta">
        <div>
          <dt>Оплата</dt>
          <dd>
            <PaymentBadge view={view} />
            <span className="small muted block">{meta.hint}</span>
          </dd>
        </div>
        {view.invoiceAvailable && (
          <div>
            <dt>Счёт</dt>
            <dd>
              № {view.invoice.number}
              <span className="small muted block">на {positions(t.pricedCount)}, без НДС · учебный</span>
            </dd>
          </div>
        )}
      </dl>

      <InvoiceButton view={view} variant={view.payment === 'unpaid' ? 'primary' : 'secondary'} />
    </section>
  )
}
