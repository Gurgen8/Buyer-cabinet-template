import { useState } from 'react'
import { computeTotals, formatRub } from '../domain/money'
import type { OrderItem, OrderView } from '../domain/types'
import { Icon } from './Icon'

type Filter = 'all' | 'matched' | 'open'

export function ItemsList({ view }: { view: OrderView }) {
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
          <ItemRow key={item.id} item={item} stage={view.stage} />
        ))}
      </ul>
    </section>
  )
}

function ItemRow({ item, stage }: { item: OrderItem; stage: OrderView['stage'] }) {
  const qty = `${item.quantity} ${item.unit}`

  if (!item.offer) {
    const clarification = item.state.kind === 'clarification' ? item.state : null
    return (
      <li id={`item-${item.id}`} className={`item item-open${clarification ? ' item-question' : ''}`}>
        <span className="item-no">{item.id}</span>
        <div className="item-main">
          <p className="item-request">
            <span className="tag">Ваша позиция</span>
            {item.clientName}
          </p>
          {clarification ? (
            <div className="item-note item-note-question">
              <Icon name="question" size={16} />
              <div>
                <p className="strong">Вопрос менеджера</p>
                <p>{clarification.question}</p>
                <a className="btn btn-secondary btn-sm" href={`mailto:sales@example.com?subject=Заявка 853933, позиция ${item.id}`}>
                  <Icon name="mail" size={16} />
                  Ответить менеджеру
                </a>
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
          {clarification ? 'Ждём ответа' : 'Цена уточняется'}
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
