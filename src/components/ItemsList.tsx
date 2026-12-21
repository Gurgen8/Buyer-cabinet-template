import { useState } from 'react'
import { computeTotals, formatRub } from '../domain/money'
import type { OrderItem, OrderView } from '../domain/types'
import { Icon } from './Icon'

type Filter = 'all' | 'matched' | 'open'

export function ItemsList({ view, onAnswer }: { view: OrderView; onAnswer: (itemId: number, answer: string) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const totals = computeTotals(view.items)
  const visible = view.items.filter((i) =>
    filter === 'all' ? true : filter === 'matched' ? i.offer !== null : i.offer === null,
  )
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: totals.totalCount },
    { id: 'matched', label: 'Подобраны', count: totals.pricedCount },
    { id: 'open', label: 'В работе', count: totals.unpricedCount },
  ]

  return (
    <section className="card items" aria-labelledby="items-title">
      <header className="items-head">
        <div>
          <h2 id="items-title">Товары по заявке</h2>
          <p className="muted small">
            Серым — позиция из вашей заявки, под ней жирным — товар поставщика, который мы предлагаем.
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label="Фильтр позиций">
          {filters.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              className={filter === f.id ? 'active' : ''}
              onClick={() => setFilter(f.id)}
              disabled={f.count === 0 && f.id !== 'all'}
            >
              {f.label} <span className="count">{f.count}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="items-cols" aria-hidden="true">
        <span>Позиция</span>
        <span>Кол-во × цена</span>
        <span>Сумма</span>
      </div>

      <ul className="item-list">
        {visible.map((item) => (
          <ItemRow key={item.id} item={item} stage={view.stage} onAnswer={onAnswer} />
        ))}
      </ul>
    </section>
  )
}

function ItemRow({
  item,
  stage,
  onAnswer,
}: {
  item: OrderItem
  stage: OrderView['stage']
  onAnswer: (itemId: number, answer: string) => void
}) {
  const qty = `${item.quantity} ${item.unit}`

  if (!item.offer) {
    const { state } = item
    const clarification = state.kind === 'clarification' ? state : null
    return (
      <li id={`item-${item.id}`} className={`item item-open${clarification ? ' item-question' : ''}`}>
        <span className="item-no">{item.id}</span>
        <div className="item-main">
          <p className="item-request">
            <span className="tag">Ваша позиция</span>
            {item.clientName}
          </p>
          {state.kind === 'clarification' ? (
            <div className="item-note item-note-question">
              <Icon name="question" size={16} />
              <div className="grow">
                <p className="strong">Вопрос менеджера</p>
                <p>{state.question}</p>
                <AnswerForm options={state.options} onSubmit={(answer) => onAnswer(item.id, answer)} />
              </div>
            </div>
          ) : state.kind === 'answered' ? (
            <div className="item-note item-note-answered">
              <Icon name="check" size={16} />
              <div>
                <p className="strong">Ответ отправлен менеджеру</p>
                <p>
                  Ваш ответ: «{state.answer}». Продолжаем подбор — цена и срок появятся здесь; в итог позиция пока не
                  входит.
                </p>
              </div>
            </div>
          ) : (
            <p className="item-note">
              <Icon name="search" size={16} />
              Подбираем товар у поставщиков. Цена и срок появятся здесь; в итог позиция пока не входит.
            </p>
          )}
        </div>
        <div className="item-qty">
          <span className="label-sm">Кол-во</span>
          {qty}
        </div>
        <div className="item-sum item-sum-open">
          <span className="label-sm">Сумма</span>
          {clarification ? 'Ждём вашего ответа' : 'Цена уточняется'}
        </div>
      </li>
    )
  }

  const { offer } = item
  const shipped = stage === 'shipped'
  return (
    <li id={`item-${item.id}`} className="item">
      <span className="item-no">{item.id}</span>
      <div className="item-main">
        <p className="item-request">
          <span className="tag">Ваша позиция</span>
          {item.clientName}
        </p>
        <p className="item-offer">
          <Icon name="arrow" size={16} className="item-offer-icon" />
          <span>
            <span className="item-offer-name">{offer.supplierName}</span>
            <span className="item-sku">Арт. {offer.supplierSku}</span>
          </span>
        </p>
        {(offer.shippingEta || shipped) && (
          <p className={`eta${shipped ? ' eta-done' : ''}`}>
            <Icon name={shipped ? 'check' : 'truck'} size={15} />
            {shipped ? 'Отгружено' : `Отгрузка: ${offer.shippingEta}`}
          </p>
        )}
      </div>
      <div className="item-qty">
        <span className="label-sm">Кол-во × цена</span>
        {qty} × {formatRub(offer.unitPriceKopecks)}
      </div>
      <div className="item-sum">
        <span className="label-sm">Сумма</span>
        {formatRub(offer.lineTotalKopecks)}
      </div>
    </li>
  )
}

const OTHER = '__other__'

function AnswerForm({ options, onSubmit }: { options: string[]; onSubmit: (answer: string) => void }) {
  const [choice, setChoice] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const answer = choice === OTHER ? comment.trim() : choice
  const extra = choice !== OTHER && comment.trim() ? ` (${comment.trim()})` : ''

  return (
    <form
      className="answer-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (answer) onSubmit(answer + extra)
      }}
    >
      <fieldset>
        <legend className="sr-only">Выберите вариант</legend>
        {[...options, OTHER].map((opt) => (
          <label key={opt} className={`choice${choice === opt ? ' choice-active' : ''}`}>
            <input type="radio" name="answer" value={opt} checked={choice === opt} onChange={() => setChoice(opt)} />
            {opt === OTHER ? 'Другой вариант' : opt}
          </label>
        ))}
      </fieldset>
      <textarea
        rows={2}
        placeholder={choice === OTHER ? 'Опишите, что нужно' : 'Комментарий для менеджера (необязательно)'}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button type="submit" className="btn btn-primary btn-sm" disabled={!answer}>
        <Icon name="mail" size={16} />
        Отправить ответ
      </button>
    </form>
  )
}
