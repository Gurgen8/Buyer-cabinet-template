import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

export const MANAGER_EMAIL = 'sales@example.com'

/**
 * "Написать менеджеру". In production this would POST to the order's message
 * thread; in the prototype the message is accepted locally and the buyer sees
 * the same confirmation they would get from a real backend.
 */
export function ContactDialog({ open, orderNumber, onClose }: { open: boolean; orderNumber: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [topic, setTopic] = useState('Вопрос по заявке')
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setSent(false)
      setText('')
      setCopied(false)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MANAGER_EMAIL)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="contact-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <h2 id="contact-title">Написать менеджеру</h2>
          <button type="button" className="icon-btn" aria-label="Закрыть" onClick={onClose}>
            ×
          </button>
        </header>

        {sent ? (
          <div className="dialog-sent">
            <span className="sent-icon">
              <Icon name="check" size={22} />
            </span>
            <p className="strong">Сообщение отправлено</p>
            <p className="muted small">
              Менеджер ответит в рабочее время, обычно в течение 2 часов. Ответ придёт на почту и появится в этой заявке.
            </p>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Готово
            </button>
          </div>
        ) : (
          <form
            className="dialog-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (text.trim()) setSent(true)
            }}
          >
            <label className="field">
              <span>Тема</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option>Вопрос по заявке</option>
                <option>Вопрос по подобранным товарам</option>
                <option>Оплата и счёт</option>
                <option>Доставка и сроки</option>
              </select>
            </label>
            <label className="field">
              <span>Сообщение</span>
              <textarea
                rows={4}
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Заявка № ${orderNumber}: …`}
                autoFocus
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
              <Icon name="mail" />
              Отправить
            </button>
            <p className="small muted dialog-alt">
              Или напишите на почту {MANAGER_EMAIL}{' '}
              <button type="button" className="link-btn" onClick={copy}>
                {copied ? 'Скопировано ✓' : 'Скопировать'}
              </button>
            </p>
          </form>
        )}
      </div>
    </dialog>
  )
}
