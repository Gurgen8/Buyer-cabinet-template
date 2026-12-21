import { computeTotals } from '../domain/money'
import { STAGES, stageIndex } from '../domain/statuses'
import type { OrderView } from '../domain/types'
import { Icon } from './Icon'
import { InvoiceButton } from './InvoiceButton'

export function StatusPanel({ view }: { view: OrderView }) {
  const current = stageIndex(view.stage)
  const totals = computeTotals(view.items)
  const matchingIncomplete = totals.unpricedCount > 0

  return (
    <section className="card status" aria-labelledby="status-title">
      <div className="status-head">
        <p className="eyebrow">Статус заявки · обновлено {view.updatedAt}</p>
        <h2 id="status-title">{view.headline}</h2>
        <p className="muted">{view.description}</p>
      </div>

      {view.action ? (
        <div className="action-box" role="note">
          <div className="action-icon">
            <Icon name="info" size={20} />
          </div>
          <div className="action-body">
            <p className="action-label">Требуется ваше действие</p>
            <p className="action-title">{view.action.title}</p>
            <p className="muted small">{view.action.text}</p>
          </div>
          <div className="action-cta">
            {view.action.cta === 'download-invoice' && <InvoiceButton view={view} />}
            {view.action.cta === 'reply-manager' && (
              <a className="btn btn-primary" href="#item-10">
                <Icon name="question" />
                Открыть вопрос
              </a>
            )}
          </div>
        </div>
      ) : (
        <p className="no-action">
          <Icon name="check" size={16} />
          От вас сейчас ничего не требуется — мы сообщим на {view.payer.email}, когда статус изменится.
        </p>
      )}

      <ol className="stepper" aria-label="Этапы обработки заявки">
        {STAGES.map((stage, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'next'
          // "Подбор" is passed, but one item is still being sourced — say so instead of a plain tick.
          const partial = stage.id === 'matching' && state === 'done' && matchingIncomplete
          return (
            <li key={stage.id} className={`step step-${state}${partial ? ' step-partial' : ''}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step-dot">{state === 'done' ? <Icon name="check" size={14} /> : i + 1}</span>
              <span className="step-text">
                <span className="step-label">{stage.label}</span>
                <span className="step-hint">
                  {partial
                    ? `${totals.pricedCount} из ${totals.totalCount}, ${totals.unpricedCount} ещё в подборе`
                    : stage.id === 'matching' && state === 'current'
                      ? `Подобрано ${totals.pricedCount} из ${totals.totalCount}`
                      : stage.hint}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
