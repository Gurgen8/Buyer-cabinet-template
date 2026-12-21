import { useCallback, useEffect, useMemo, useState } from 'react'
import { ContactDialog } from './components/ContactDialog'
import { DemoSwitcher } from './components/DemoSwitcher'
import { InvoiceButton } from './components/InvoiceButton'
import { ItemsList } from './components/ItemsList'
import { PayerCard } from './components/PayerCard'
import { StatusPanel } from './components/StatusPanel'
import { PaymentBadge, SummaryCard } from './components/SummaryCard'
import { computeTotals, formatRub } from './domain/money'
import { applyAnswers, getScenario, type ScenarioId } from './domain/scenarios'
import { STAGES, stageIndex } from './domain/statuses'

function readScenarioFromUrl(): ScenarioId {
  return getScenario(new URLSearchParams(window.location.search).get('state')).id
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(readScenarioFromUrl)
  // Answers to manager questions; reset whenever the demo state changes.
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [contactOpen, setContactOpen] = useState(false)
  const view = useMemo(() => applyAnswers(getScenario(scenarioId).build(), answers), [scenarioId, answers])
  const answer = useCallback((itemId: number, text: string) => setAnswers((a) => ({ ...a, [itemId]: text })), [])
  const totals = computeTotals(view.items)

  const changeScenario = useCallback((id: ScenarioId) => {
    const url = new URL(window.location.href)
    url.searchParams.set('state', id)
    window.history.pushState(null, '', url)
    setScenarioId(id)
    setAnswers({})
  }, [])

  useEffect(() => {
    const onPop = () => {
      setScenarioId(readScenarioFromUrl())
      setAnswers({})
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    document.title = `Заявка № ${view.number} — ${STAGES[stageIndex(view.stage)].label}`
  }, [view])

  return (
    <>
      <div className="training-banner">Учебный прототип · вымышленные данные · не для реальных платежей</div>
      <DemoSwitcher value={scenarioId} onChange={changeScenario} />

      <header className="topbar">
        <div className="container topbar-inner">
          <span className="logo" aria-hidden="true">
            УТ
          </span>
          <span className="brand">Учебная торговая компания</span>
          <span className="topbar-user">{view.payer.name}</span>
        </div>
      </header>

      <main className="container page">
        <div className="page-title">
          <p className="muted small">Мои заявки /</p>
          <h1>Заявка № {view.number}</h1>
          <div className="title-badges">
            <span className="badge badge-stage">{STAGES[stageIndex(view.stage)].label}</span>
            <PaymentBadge view={view} />
          </div>
        </div>

        <div className="layout">
          <div className="col-main">
            <StatusPanel view={view} />
            <ItemsList view={view} onAnswer={answer} />
          </div>
          <aside className="col-side">
            <SummaryCard view={view} />
            <PayerCard view={view} onContact={() => setContactOpen(true)} />
          </aside>
        </div>
      </main>

      <footer className="container footer small muted">
        Все реквизиты и документы учебные; счёт не предназначен для оплаты.
      </footer>

      <ContactDialog open={contactOpen} orderNumber={view.number} onClose={() => setContactOpen(false)} />

      {/* Mobile: the total and the invoice stay reachable while scrolling through long item lists. */}
      <div className="mobile-bar">
        <div>
          <span className="small muted block">
            {totals.unpricedCount ? `Подобрано ${totals.pricedCount} из ${totals.totalCount}` : 'Итого'}
          </span>
          <strong>{totals.pricedCount ? formatRub(totals.pricedKopecks) : '—'}</strong>
        </div>
        <InvoiceButton view={view} compact />
      </div>
    </>
  )
}
