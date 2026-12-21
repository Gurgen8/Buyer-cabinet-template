import type { OrderView } from '../domain/types'
import { MANAGER_EMAIL } from './ContactDialog'
import { Icon } from './Icon'

export function PayerCard({ view, onContact }: { view: OrderView; onContact: () => void }) {
  const p = view.payer
  return (
    <section className="card payer" aria-labelledby="payer-title">
      <h2 id="payer-title" className="h3">
        Плательщик
      </h2>
      <p className="strong">{p.name}</p>
      <dl className="kv">
        <div>
          <dt>ИНН / КПП</dt>
          <dd className="mono">
            {p.inn} / {p.kpp}
          </dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{p.address}</dd>
        </div>
        <div>
          <dt>Эл. почта</dt>
          <dd>{p.email}</dd>
        </div>
      </dl>
      {p.isFictional && <p className="small muted">{p.note}</p>}

      <hr />

      <h3 className="h3">Ваш менеджер</h3>
      <p className="small muted">Отдел продаж учебной компании · пн–пт, 9:00–18:00</p>
      <button type="button" className="btn btn-secondary" onClick={onContact}>
        <Icon name="mail" size={16} />
        Написать менеджеру
      </button>
      <p className="small muted">или на почту {MANAGER_EMAIL}</p>
    </section>
  )
}
