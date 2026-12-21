import { useEffect, useRef } from 'react'
import { SCENARIOS, type ScenarioId } from '../domain/scenarios'

/**
 * Prototype-only control: lets a reviewer step through the order's life
 * cycle. The choice lives in the URL (?state=…) so every state has a
 * shareable link.
 */
export function DemoSwitcher({ value, onChange }: { value: ScenarioId; onChange: (id: ScenarioId) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // On phones the chips scroll horizontally — keep the active one visible.
  useEffect(() => {
    ref.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [value])

  return (
    <div className="demo" role="region" aria-label="Демонстрация состояний">
      <div className="demo-inner">
        <span className="demo-label">Демо-состояние заявки</span>
        <div className="demo-options" ref={ref}>
          {SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={s.id === value ? 'active' : ''}
              aria-pressed={s.id === value}
              onClick={() => onChange(s.id)}
            >
              <span className="demo-step">{i + 1}</span>
              {s.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
